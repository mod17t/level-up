/* Programme de tests : lié au code de l'apprenant et aux fichiers de tests. Lancé par lanceur.c, un processus par test.
 *   ./tests            écrit la liste des tests sur le descripteur 3 (« fichier\tnom » par ligne)
 *   ./tests <numéro>   lit un jeton sur le descripteur 3, joue ce test, écrit « jeton verdict » sur le descripteur 4
 */
#include "epreuve.h"

#include <math.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

#define JETON 32
#define CASES_MAX 40

/* Présent seulement avec les contrôles de mémoire. */
extern int __lsan_do_recoverable_leak_check(void) __attribute__((weak));

static struct lu_test *premier;
static char jeton[JETON + 1];

/* Les constructeurs des fichiers sont appelés dans un ordre choisi par l'éditeur de liens : on trie. */
void lu_inscrire(struct lu_test *t) {
    struct lu_test **p = &premier;
    while (*p) {
        int c = strcmp((*p)->fichier, t->fichier);
        if (c > 0 || (c == 0 && (*p)->ligne > t->ligne)) break;
        p = &(*p)->suivant;
    }
    t->suivant = *p;
    *p = t;
}

static void envoyer(const char *texte, size_t n) {
    while (n > 0) {
        ssize_t e = write(4, texte, n);
        if (e <= 0) _exit(70);
        texte += e;
        n -= (size_t)e;
    }
}

/* Verdict : « <jeton> <mot>\n » puis, pour un échec, message, attendu et obtenu, chacun terminé par un octet nul. */
static void verdict(const char *mot) {
    fflush(NULL);
    envoyer(jeton, JETON);
    envoyer(" ", 1);
    envoyer(mot, strlen(mot));
    envoyer("\n", 1);
}

void lu_echec(const char *attendu, const char *obtenu, const char *format, ...) {
    char message[1024];
    va_list args;
    va_start(args, format);
    vsnprintf(message, sizeof message, format, args);
    va_end(args);
    verdict("echec");
    envoyer(message, strlen(message) + 1);
    envoyer(attendu, strlen(attendu) + 1);
    envoyer(obtenu, strlen(obtenu) + 1);
    _exit(0);
}

/* Quelques tampons à tour de rôle : un message montre au plus deux valeurs, écrites avant d'être lues. */
static char *tampon(void) {
    static char t[4][2048];
    static int i;
    i = (i + 1) % 4;
    return t[i];
}

const char *lu_ecrire_entier(long long v) {
    char *t = tampon();
    snprintf(t, 2048, "%lld", v);
    return t;
}

const char *lu_ecrire_naturel(unsigned long long v) {
    char *t = tampon();
    snprintf(t, 2048, "%llu", v);
    return t;
}

const char *lu_ecrire_hexa(unsigned long long v, size_t octets) {
    char *t = tampon();
    if (octets < 8) v &= (1ULL << (8 * octets)) - 1;
    snprintf(t, 2048, "0x%0*llX", (int)(2 * octets), v);
    return t;
}

/* La plus courte écriture qui redonne exactement la même valeur. */
const char *lu_ecrire_reel(double v) {
    char *t = tampon();
    if (isnan(v)) return strcpy(t, "NaN");
    if (isinf(v)) return strcpy(t, v > 0 ? "+infini" : "-infini");
    for (int p = 1; p <= 17; p++) {
        snprintf(t, 2048, "%.*g", p, v);
        if (strtod(t, NULL) == v) break;
    }
    /* 30 plutôt que 3e+01 : la puissance de dix ne sert qu'aux nombres vraiment grands ou vraiment petits. */
    if (strchr(t, 'e') && fabs(v) >= 1e-5 && fabs(v) < 1e16)
        for (int p = 0; p <= 22; p++) {
            snprintf(t, 2048, "%.*f", p, v);
            if (strtod(t, NULL) == v) break;
        }
    return t;
}

const char *lu_ecrire_pointeur(const void *v) { return v ? "un pointeur non nul" : "NULL"; }

const char *lu_ecrire_texte(const char *v) {
    char *t = tampon();
    if (!v) return strcpy(t, "NULL");
    snprintf(t, 2048, "\"%.1500s\"", v);
    return t;
}

const char *lu_ecrire_entiers(const void *p, size_t n, size_t taille, int signe) {
    char *t = tampon();
    const unsigned char *octets = p;
    size_t ecrit = (size_t)snprintf(t, 2048, "[");
    for (size_t i = 0; i < n && i < CASES_MAX; i++) {
        unsigned long long v = 0;
        memcpy(&v, octets + i * taille, taille);
        long long s = (long long)v;
        if (signe && taille < 8 && (v >> (8 * taille - 1)) & 1) s = (long long)(v | (~0ULL << (8 * taille)));
        ecrit += (size_t)snprintf(t + ecrit, 2048 - ecrit, signe ? "%s%lld" : "%s%llu", i ? ", " : "", s);
    }
    snprintf(t + ecrit, 2048 - ecrit, n > CASES_MAX ? ", …]" : "]");
    return t;
}

bool lu_memes_textes(const char *a, const char *b) { return a == b || (a && b && strcmp(a, b) == 0); }

bool lu_proches(double a, double b, double ecart) { return a == b || (isnan(a) && isnan(b)) || fabs(a - b) <= ecart; }

/* long lu_trampoline(fonction, arguments, unsigned *changes) : appelle la fonction avec des valeurs témoins dans les
 * registres que l'appelé doit préserver, puis note (un bit par registre) ceux qui ont changé. */
long lu_trampoline(const void *fonction, const long arguments[6], unsigned *changes);
__asm__(
    ".text\n.globl lu_trampoline\n.type lu_trampoline, @function\n"
    "lu_trampoline:\n"
    "  push %rbx\n  push %rbp\n  push %r12\n  push %r13\n  push %r14\n  push %r15\n  push %rdx\n"
    "  mov %rdi, %rax\n  mov %rsi, %r10\n"
    "  mov (%r10), %rdi\n  mov 8(%r10), %rsi\n  mov 16(%r10), %rdx\n  mov 24(%r10), %rcx\n  mov 32(%r10), %r8\n  mov 40(%r10), %r9\n"
    "  movabs $0x1111111122222222, %rbx\n  movabs $0x3333333344444444, %rbp\n  movabs $0x5555555566666666, %r12\n"
    "  movabs $0x7777777788888888, %r13\n  movabs $0x1234567812345678, %r14\n  movabs $0x2468246824682468, %r15\n"
    "  call *%rax\n"
    "  xor %ecx, %ecx\n"
    "  movabs $0x1111111122222222, %r10\n  cmp %r10, %rbx\n  je 1f\n  or $1, %ecx\n1:\n"
    "  movabs $0x3333333344444444, %r10\n  cmp %r10, %rbp\n  je 1f\n  or $2, %ecx\n1:\n"
    "  movabs $0x5555555566666666, %r10\n  cmp %r10, %r12\n  je 1f\n  or $4, %ecx\n1:\n"
    "  movabs $0x7777777788888888, %r10\n  cmp %r10, %r13\n  je 1f\n  or $8, %ecx\n1:\n"
    "  movabs $0x1234567812345678, %r10\n  cmp %r10, %r14\n  je 1f\n  or $16, %ecx\n1:\n"
    "  movabs $0x2468246824682468, %r10\n  cmp %r10, %r15\n  je 1f\n  or $32, %ecx\n1:\n"
    "  pop %rdx\n  mov %ecx, (%rdx)\n"
    "  pop %r15\n  pop %r14\n  pop %r13\n  pop %r12\n  pop %rbp\n  pop %rbx\n  ret\n"
    ".size lu_trampoline, .-lu_trampoline\n");

long lu_appel(const void *fonction, const long arguments[6]) {
    static const char *const noms[] = {"rbx", "rbp", "r12", "r13", "r14", "r15"};
    unsigned changes = 0;
    long rendu = lu_trampoline(fonction, arguments, &changes);
    for (int i = 0; i < 6; i++)
        if (changes & (1u << i)) lu_echec("registre intact", "registre modifié", "La fonction rend le registre %s à son appelant avec une autre valeur", noms[i]);
    return rendu;
}

int main(int argc, char **argv) {
    if (argc < 2) {
        for (struct lu_test *t = premier; t; t = t->suivant) dprintf(3, "%s\t%s\n", t->fichier, t->nom);
        _exit(0);
    }
    if (read(3, jeton, JETON) != JETON) _exit(71);
    close(3);
    int numero = atoi(argv[1]);
    struct lu_test *t = premier;
    while (t && numero-- > 0) t = t->suivant;
    if (!t) _exit(72);
    /* Sans tampon : ce que le code affiche avant un plantage n'est jamais perdu. */
    setvbuf(stdout, NULL, _IONBF, 0);
    t->corps();
    if (__lsan_do_recoverable_leak_check && getenv("LU_FUITES")) {
        fflush(NULL);
        if (__lsan_do_recoverable_leak_check()) {
            verdict("fuite");
            _exit(0);
        }
    }
    verdict("ok");
    _exit(0);
}
