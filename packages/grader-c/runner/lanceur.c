/* Lanceur du correcteur C : ne contient et ne charge jamais le code de l'apprenant.
 *
 *   lanceur <travail> <délai en ms, pour l'ensemble des tests, hors compilation> <options> <uid|->
 *
 * <travail>/src contient les sources, epreuve.h et epreuve.c ; tout le reste de <travail> est à lui. Il compile, demande
 * la liste des tests, puis joue chaque test dans un processus neuf : un plantage n'arrête que ce test.
 * <options> : « m » contrôles de mémoire (ASan, UBSan), « f » fuites, « p » programme avec son propre main (pas de tests).
 * <uid> : utilisateur sans droits qui compile et exécute (le lanceur, lui, reste root dans la sandbox).
 *
 * Sortie : une suite d'enregistrements « nom longueur\n<octets>\n », terminée par « fin 0\n\n ». Le code de l'apprenant
 * n'a jamais accès à cette sortie : la sienne va dans des tubes.
 */
#define _GNU_SOURCE
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <grp.h>
#include <poll.h>
#include <signal.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/personality.h>
#include <sys/prctl.h>
#include <sys/random.h>
#include <sys/resource.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

enum { TESTS_MAX = 300, SOURCES_MAX = 100, SORTIE_MAX = 64 * 1024, RAPPORT_MAX = 32 * 1024, MEMOIRE_MAX = 256, JETON = 32, COMPILATION_MS = 20000 };

struct tampon {
    char *octets;
    size_t taille, max;
};

struct execution {
    struct tampon sortie, verdict;
    int code, signal;
    int delai, memoire;
    long ms;
};

static long debut_ms, limite_ms;
static long uid = -1;
static char travail[4000];

static long maintenant(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec * 1000L + t.tv_nsec / 1000000L;
}

static long reste(void) { return debut_ms + limite_ms - maintenant(); }

static void enregistrer(const char *nom, const void *octets, size_t n) {
    printf("%s %zu\n", nom, n);
    fwrite(octets, 1, n, stdout);
    putchar('\n');
}

static void enregistrer_texte(const char *nom, const char *format, ...) {
    char t[8192];
    va_list a;
    va_start(a, format);
    vsnprintf(t, sizeof t, format, a);
    va_end(a);
    enregistrer(nom, t, strlen(t));
}

static void finir(void) {
    printf("fin 0\n\n");
    fflush(stdout);
    exit(0);
}

static void panne(const char *quoi) {
    enregistrer_texte("panne", "%s : %s", quoi, strerror(errno));
    finir();
}

/* Lit ce qui est disponible ; faux à la fin du tube. Au-delà de la taille maximale, les octets sont jetés. */
static int lire(int fd, struct tampon *t) {
    char bloc[8192];
    for (;;) {
        ssize_t n = read(fd, bloc, sizeof bloc);
        if (n == 0) return 0;
        if (n < 0) return errno == EAGAIN || errno == EINTR;
        size_t place = t->max - t->taille, garde = (size_t)n < place ? (size_t)n : place;
        memcpy(t->octets + t->taille, bloc, garde);
        t->taille += garde;
    }
}

static struct tampon neuf(size_t max) {
    struct tampon t = {calloc(1, max + 1), 0, max};
    if (!t.octets) exit(75);
    return t;
}

/* Mémoire réellement occupée par un processus, en Mo. */
static long memoire_mo(pid_t p) {
    char chemin[64];
    snprintf(chemin, sizeof chemin, "/proc/%d/statm", (int)p);
    FILE *f = fopen(chemin, "re");
    if (!f) return 0;
    long total = 0, resident = 0;
    int lus = fscanf(f, "%ld %ld", &total, &resident);
    fclose(f);
    return lus == 2 ? resident * (sysconf(_SC_PAGESIZE) / 1024) / 1024 : 0;
}

static void plafond(int quoi, rlim_t v) {
    struct rlimit r = {v, v};
    setrlimit(quoi, &r);
}

/* Tue tout ce que le code de l'apprenant a laissé, et ramasse les processus morts (le lanceur en hérite). Un seul
 * kill(-1) par l'utilisateur sans droits vise tous ses processus à la fois : une bombe à fork ne lui échappe pas. */
static void balayer(void) {
    for (int essai = 0; essai < 200; essai++) {
        if (uid > 0) {
            pid_t t = fork();
            if (t == 0) {
                if (setresuid((uid_t)uid, (uid_t)uid, (uid_t)uid) == 0) kill(-1, SIGKILL);
                _exit(0);
            }
            if (t > 0) waitpid(t, NULL, 0);
        }
        pid_t r;
        while ((r = waitpid(-1, NULL, WNOHANG)) > 0) {}
        if (r < 0) return; /* plus aucun enfant */
        usleep(1000);
    }
}

/* Lance un programme dans son propre groupe de processus. `entree3` : écrit sur son descripteur 3 (jeton) ; sinon le
 * descripteur 3 est, comme le 4, relié au verdict (liste des tests). */
static struct execution executer(char *const argv[], char *const envp[], const char *entree3, long delai, int compile) {
    struct execution e = {neuf(compile ? 512 * 1024 : SORTIE_MAX), neuf(256 * 1024), -1, 0, 0, 0, 0};
    int s[2], v[2], j[2] = {-1, -1};
    if (pipe2(s, O_CLOEXEC) || pipe2(v, O_CLOEXEC) || (entree3 && pipe2(j, O_CLOEXEC))) panne("pipe");
    long depart = maintenant();
    pid_t p = fork();
    if (p < 0) panne("fork");
    if (p == 0) {
        setpgid(0, 0);
        int nul = open("/dev/null", O_RDWR);
        /* Descripteurs déplacés au-dessus de 10 d'abord : dup2 ne peut ainsi pas en écraser un qui sert encore. */
        int hs = fcntl(s[1], F_DUPFD_CLOEXEC, 10), hv = fcntl(v[1], F_DUPFD_CLOEXEC, 10), hj = entree3 ? fcntl(j[0], F_DUPFD_CLOEXEC, 10) : hv;
        if (nul < 0 || hs < 0 || hv < 0 || hj < 0) _exit(126);
        dup2(nul, 0), dup2(hs, 1), dup2(hs, 2), dup2(hj, 3), dup2(hv, 4);
        /* Le descripteur 3 ou 4 pouvait porter CLOEXEC sur lui-même : dup2 sur un autre numéro l'efface. */
        for (int fd = 5; fd < 256; fd++) close(fd);
        plafond(RLIMIT_CORE, 0);
        plafond(RLIMIT_FSIZE, compile ? 64u << 20 : 4u << 20);
        if (compile) plafond(RLIMIT_AS, 1024u << 20);
        plafond(RLIMIT_CPU, (rlim_t)(delai / 1000 + 2));
        if (uid > 0) {
            plafond(RLIMIT_NPROC, 64);
            if (setgroups(0, NULL) || setresgid((gid_t)uid, (gid_t)uid, (gid_t)uid) || setresuid((uid_t)uid, (uid_t)uid, (uid_t)uid)) _exit(126);
        }
        prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0);
        /* Adresses fixes : mêmes résultats d'une exécution à l'autre, et ASan démarre à coup sûr. */
        if (!compile) personality(ADDR_NO_RANDOMIZE);
        execve(argv[0], argv, envp);
        _exit(127);
    }
    setpgid(p, p);
    close(s[1]);
    close(v[1]);
    if (entree3) {
        close(j[0]);
        if (write(j[1], entree3, JETON) != JETON) e.code = -1;
        close(j[1]);
    }
    fcntl(s[0], F_SETFL, O_NONBLOCK);
    fcntl(v[0], F_SETFL, O_NONBLOCK);
    int statut = 0, vivant = 1, ouverts = 1, ouvertv = 1;
    while (vivant) {
        struct pollfd f[2] = {{ouverts ? s[0] : -1, POLLIN, 0}, {ouvertv ? v[0] : -1, POLLIN, 0}};
        poll(f, 2, 5);
        if (ouverts) ouverts = lire(s[0], &e.sortie);
        if (ouvertv) ouvertv = lire(v[0], &e.verdict);
        if (waitpid(p, &statut, WNOHANG) == p) {
            vivant = 0;
        } else if (maintenant() - depart > delai) {
            e.delai = 1;
        } else if (!compile && memoire_mo(p) > MEMOIRE_MAX) {
            e.memoire = 1;
        }
        if (vivant && (e.delai || e.memoire)) {
            kill(-p, SIGKILL);
            kill(p, SIGKILL);
            waitpid(p, &statut, 0);
            vivant = 0;
        }
    }
    /* Ce que le test aurait lancé ne lui survit pas ; puis on vide ce qui reste dans les tubes. */
    kill(-p, SIGKILL);
    if (!compile) balayer();
    if (ouverts) lire(s[0], &e.sortie);
    if (ouvertv) lire(v[0], &e.verdict);
    close(s[0]);
    close(v[0]);
    if (WIFEXITED(statut)) e.code = WEXITSTATUS(statut);
    if (WIFSIGNALED(statut)) e.signal = WTERMSIG(statut);
    e.ms = maintenant() - depart;
    return e;
}

static void liberer(struct execution *e) {
    free(e->sortie.octets);
    free(e->verdict.octets);
}

/* Sources à compiler (*.c et *.s), par ordre alphabétique de chemin, sans suivre les liens symboliques. */
static char *sources[SOURCES_MAX];
static int nb_sources;
static int par_nom(const void *a, const void *b) { return strcmp(*(char *const *)a, *(char *const *)b); }
static void parcourir(const char *relatif, int profondeur) {
    char dossier[8192];
    snprintf(dossier, sizeof dossier, "%s/src%s%s", travail, *relatif ? "/" : "", relatif);
    DIR *d = opendir(dossier);
    if (!d) return;
    for (struct dirent *f; (f = readdir(d));) {
        if (f->d_name[0] == '.') continue;
        char nom[2048];
        if (snprintf(nom, sizeof nom, "%s%s%s", relatif, *relatif ? "/" : "", f->d_name) >= (int)sizeof nom) continue;
        size_t n = strlen(nom);
        if (f->d_type == DT_DIR && profondeur < 6) parcourir(nom, profondeur + 1);
        else if (f->d_type == DT_REG && n > 2 && (!strcmp(nom + n - 2, ".c") || !strcmp(nom + n - 2, ".s")) && nb_sources < SOURCES_MAX)
            sources[nb_sources++] = strdup(nom);
    }
    closedir(d);
}

int main(int argc, char **argv) {
    if (argc != 5) return 64;
    debut_ms = maintenant();
    snprintf(travail, sizeof travail, "%s", argv[1]);
    limite_ms = atol(argv[2]);
    int memoire = strchr(argv[3], 'm') != NULL, fuites = strchr(argv[3], 'f') != NULL, programme = strchr(argv[3], 'p') != NULL;
    if (strcmp(argv[4], "-")) {
        uid = atol(argv[4]);
        if (uid <= 0) return 64;
    }
    signal(SIGPIPE, SIG_IGN);
    prctl(PR_SET_CHILD_SUBREAPER, 1, 0, 0, 0);
    umask(077);

    char src[4096], bin[4096], tmp[4200], san[4600];
    snprintf(src, sizeof src, "%s/src", travail);
    snprintf(bin, sizeof bin, "%s/bin/tests", travail);
    snprintf(tmp, sizeof tmp, "TMPDIR=%s/tmp", travail);
    if (chdir(src)) panne("dossier des sources");

    /* Compilation. */
    parcourir("", 0);
    qsort(sources, (size_t)nb_sources, sizeof *sources, par_nom);
    char *cc[SOURCES_MAX + 48];
    int n = 0;
    static char *const base[] = {"/usr/bin/gcc", "-std=gnu17", "-g", "-fno-omit-frame-pointer", "-U_FORTIFY_SOURCE",
                                 /* Une variable locale jamais initialisée vaut toujours la même valeur absurde, au lieu de 0 par chance. */
                                 "-ftrivial-auto-var-init=pattern",
                                 "-Wall", "-Wextra", "-Werror=implicit-function-declaration", "-Werror=implicit-int", "-Werror=incompatible-pointer-types",
                                 "-Werror=int-conversion", "-Werror=return-type", "-fdiagnostics-plain-output", "-fno-diagnostics-show-option", "-I.", "-Wl,-z,noexecstack"};
    for (size_t i = 0; i < sizeof base / sizeof *base; i++) cc[n++] = base[i];
    if (memoire) {
        cc[n++] = "-fsanitize=address,undefined";
        /* Double emploi avec ASan, dont les messages sont plus clairs. */
        cc[n++] = "-fno-sanitize=object-size";
        cc[n++] = "-fno-sanitize-recover=all";
        /* Dès -O1, gcc efface une double libération ou une écriture dont personne ne lit le résultat : la faute passerait inaperçue. */
        cc[n++] = "-O0";
    } else {
        cc[n++] = "-O1";
    }
    for (int i = 0; i < nb_sources; i++) cc[n++] = sources[i];
    cc[n++] = "-o";
    cc[n++] = bin;
    cc[n++] = "-lm";
    cc[n] = NULL;
    char *env_cc[] = {"PATH=/usr/bin:/bin", "LC_ALL=C", tmp, NULL};
    struct execution e = executer(cc, env_cc, NULL, COMPILATION_MS, 1);
    enregistrer_texte("compilation", "%d %d %d", e.code, e.signal, e.delai);
    enregistrer("diagnostics", e.sortie.octets, e.sortie.taille);
    int compile = e.code == 0 && !e.signal && !e.delai;
    liberer(&e);
    if (!compile) finir();

    /* Les sources (tests compris) disparaissent avant toute exécution du code de l'apprenant. */
    if (chdir(travail)) panne("dossier de travail");
    char *rm[] = {"/usr/bin/rm", "-rf", src, NULL};
    e = executer(rm, env_cc, NULL, 5000, 1);
    liberer(&e);
    if (access(src, F_OK) == 0) panne("effacement des sources");
    /* Le délai ne compte que l'exécution, pas la compilation. */
    debut_ms = maintenant();
    char exe[4096];
    snprintf(exe, sizeof exe, "%s/exec", travail);
    if (chdir(exe)) panne("dossier d'exécution");

    snprintf(san, sizeof san,
             "ASAN_OPTIONS=log_path=%s/rapports/r:quarantine_size_mb=16:max_allocation_size_mb=%d:allocator_may_return_null=1:detect_leaks=%d:"
             "handle_abort=0:detect_stack_use_after_return=1:symbolize=1:external_symbolizer_path=",
             travail, MEMOIRE_MAX, fuites);
    char *env[] = {"PATH=/usr/bin:/bin", "LC_ALL=C.UTF-8", san, "UBSAN_OPTIONS=print_stacktrace=0", fuites && memoire ? "LU_FUITES=1" : NULL, NULL};

    if (programme) {
        char *cmd[] = {bin, NULL};
        e = executer(cmd, env, NULL, reste(), 0);
        enregistrer_texte("programme", "%d %d %d %d", e.code, e.signal, e.delai, e.memoire);
        enregistrer("sortie", e.sortie.octets, e.sortie.taille);
        finir();
    }

    /* Liste des tests : le code de l'apprenant peut déjà tourner ici (constructeurs). */
    char *liste[] = {bin, NULL};
    e = executer(liste, env, NULL, reste(), 0);
    if (e.code != 0 || e.signal || e.delai || e.memoire) {
        enregistrer_texte("avant", "%d %d %d %d", e.code, e.signal, e.delai, e.memoire);
        finir();
    }
    char *noms[TESTS_MAX];
    int nb = 0;
    for (char *l = strtok(e.verdict.octets, "\n"); l && nb < TESTS_MAX; l = strtok(NULL, "\n")) noms[nb++] = strdup(l);
    liberer(&e);

    for (int i = 0; i < nb; i++) {
        enregistrer("test", noms[i], strlen(noms[i]));
        long budget = reste();
        if (budget <= 0) {
            enregistrer("pas-joue", "", 0);
            continue;
        }
        unsigned char hasard[JETON / 2];
        char jeton[JETON + 1], numero[16];
        if (getrandom(hasard, sizeof hasard, 0) != (ssize_t)sizeof hasard) panne("getrandom");
        for (size_t k = 0; k < sizeof hasard; k++) sprintf(jeton + 2 * k, "%02x", hasard[k]);
        snprintf(numero, sizeof numero, "%d", i);
        char *cmd[] = {bin, numero, NULL};
        e = executer(cmd, env, jeton, budget, 0);
        enregistrer_texte("fin-test", "%d %d %d %d %ld", e.code, e.signal, e.delai, e.memoire, e.ms);
        /* Un verdict ne compte qu'avec le jeton du test. */
        if (e.verdict.taille > JETON && !memcmp(e.verdict.octets, jeton, JETON)) enregistrer("verdict", e.verdict.octets + JETON + 1, e.verdict.taille - JETON - 1);
        enregistrer("sortie", e.sortie.octets, e.sortie.taille);
        liberer(&e);

        /* Rapport d'ASan ou de LSan de ce test (dossier écrit par l'utilisateur sans droits : liens refusés). */
        char dossier[4200];
        snprintf(dossier, sizeof dossier, "%s/rapports", travail);
        DIR *d = opendir(dossier);
        for (struct dirent *f; d && (f = readdir(d));) {
            if (f->d_name[0] == '.') continue;
            int fd = openat(dirfd(d), f->d_name, O_RDONLY | O_NOFOLLOW | O_NONBLOCK | O_CLOEXEC);
            struct stat st;
            if (fd >= 0 && fstat(fd, &st) == 0 && S_ISREG(st.st_mode)) {
                struct tampon r = neuf(RAPPORT_MAX);
                lire(fd, &r);
                enregistrer("rapport", r.octets, r.taille);
                /* ASan ne sait pas nommer la ligne d'une fonction en assembleur : addr2line, lui, la connaît. */
                char *haut = strstr(r.octets, "    #0 0x"), *fin = haut ? strchr(haut, '\n') : NULL, *ou = haut ? strstr(haut, "/bin/tests+0x") : NULL;
                if (ou && fin && ou < fin) {
                    char adresse[24] = "";
                    sscanf(ou + strlen("/bin/tests+"), "%20[0-9a-fx]", adresse);
                    char *cherche[] = {"/usr/bin/addr2line", "-e", bin, adresse, NULL};
                    struct execution l = executer(cherche, env_cc, NULL, 3000, 1);
                    if (l.code == 0) enregistrer("ligne", l.sortie.octets, l.sortie.taille);
                    liberer(&l);
                }
                free(r.octets);
            }
            if (fd >= 0) close(fd);
            unlinkat(dirfd(d), f->d_name, 0);
        }
        if (d) closedir(d);
    }
    finir();
}
