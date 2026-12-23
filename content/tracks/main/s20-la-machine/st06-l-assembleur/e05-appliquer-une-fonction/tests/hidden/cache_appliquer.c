#include <string.h>
#include <sys/mman.h>
#include "epreuve.h"

void appliquer(int32_t *t, size_t n, int32_t (*f)(int32_t));
int64_t accumuler(const int32_t *t, size_t n, int64_t depart, int64_t (*f)(int64_t, int32_t));

/* Deux fonctions qui changent tous les registres qu'un appel a le droit de changer, et comptent les appels mal alignés.
 * rude_tripler(x) = 3x ; rude_melanger(acc, x) = 2·acc + x. */
extern int32_t rude_tripler(int32_t x);
extern int64_t rude_melanger(int64_t acc, int32_t x);
extern int rude_mal_alignes;
__asm__(
    ".data\n.balign 4\n.globl rude_mal_alignes\nrude_mal_alignes: .long 0\n"
    ".text\n"
    "rude_salir:\n"
    "  lea 16(%rsp), %r11\n  test $15, %r11b\n  je 1f\n  incl rude_mal_alignes(%rip)\n1:\n"
    "  movabs $0x5A5A5A5A5A5A5A5A, %r11\n  mov %r11, %rcx\n  mov %r11, %rdx\n  mov %r11, %rsi\n  mov %r11, %rdi\n"
    "  mov %r11, %r8\n  mov %r11, %r9\n  mov %r11, %r10\n"
    "  mov %r11, -8(%rsp)\n  mov %r11, -16(%rsp)\n  mov %r11, -24(%rsp)\n  mov %r11, -32(%rsp)\n  mov %r11, -40(%rsp)\n  mov %r11, -48(%rsp)\n"
    "  ret\n"
    ".globl rude_tripler\nrude_tripler:\n"
    "  lea (%rdi,%rdi,2), %eax\n  movabs $0x7777777700000000, %r11\n  or %r11, %rax\n  call rude_salir\n  ret\n"
    ".globl rude_melanger\nrude_melanger:\n"
    "  movslq %esi, %rax\n  lea (%rax,%rdi,2), %rax\n  call rude_salir\n  ret\n");

static int appels;
static int32_t vus[16];
static int32_t noter(int32_t x) {
    if (appels < 16) vus[appels] = x;
    appels++;
    return x;
}
static int64_t noter_deux(int64_t acc, int32_t x) {
    noter(x);
    return acc;
}

TEST(vide, "Un tableau vide : la fonction n'est jamais appelée") {
    APPEL(appliquer, 0, 0, (long)noter);
    EGAL(-7000000000, APPEL(accumuler, 0, 0, -7000000000, (long)noter_deux), "Sans aucune case, accumuler rend la valeur de départ");
    EGAL(0, appels, "Sans aucune case, la fonction reçue n'est jamais appelée");
}

TEST(ordre, "Une fois par case, dans l'ordre") {
    int32_t t[] = {5, -6, 7, 8};
    int32_t attendu[] = {5, -6, 7, 8};
    APPEL(appliquer, (long)t, 4, (long)noter);
    EGAL(4, appels, "appliquer appelle la fonction une fois par case");
    EGAL_TABLEAU(attendu, vus, 4, "appliquer parcourt les cases de la première à la dernière");
    appels = 0;
    APPEL(accumuler, (long)t, 4, 0, (long)noter_deux);
    EGAL(4, appels, "accumuler appelle la fonction une fois par case");
    EGAL_TABLEAU(attendu, vus, 4, "accumuler parcourt les cases de la première à la dernière");
}

TEST(appliquer_rude, "appliquer avec une fonction qui change tout ce qu'elle peut") {
    int32_t t[] = {1, -2, 3, 40, -50, 99};
    int32_t attendu[] = {3, -6, 9, 120, -150, 99};
    APPEL(appliquer, (long)t, 5, (long)rude_tripler);
    EGAL_TABLEAU(attendu, t, 6, "Chaque case reçoit le résultat de la fonction, et rien n'est écrit après la dernière");
}

TEST(accumuler_rude, "accumuler avec une fonction qui change tout ce qu'elle peut") {
    static const int32_t t[] = {1, -2, 3, 4};
    EGAL(170, APPEL(accumuler, (long)t, 4, 10, (long)rude_melanger), "L'accumulateur passe d'un appel au suivant, case après case");
}

TEST(alignement_appliquer, "appliquer : la pile est alignée avant chaque appel") {
    int32_t t[] = {1, 2, 3};
    APPEL(appliquer, (long)t, 3, (long)rude_tripler);
    EGAL(9, t[2], "La fonction reçue est bien appelée, jusqu'à la dernière case");
    EGAL(0, rude_mal_alignes, "Dans appliquer, rsp n'est pas un multiple de 16 juste avant un call");
}

TEST(alignement_accumuler, "accumuler : la pile est alignée avant chaque appel") {
    static const int32_t t[] = {1, 2, 3};
    EGAL(11, APPEL(accumuler, (long)t, 3, 0, (long)rude_melanger), "La fonction reçue est bien appelée pour chaque case");
    EGAL(0, rude_mal_alignes, "Dans accumuler, rsp n'est pas un multiple de 16 juste avant un call");
}

TEST(accumuler_large, "Un accumulateur de 64 bits") {
    static const int32_t t[] = {2000000000, -1};
    EGAL(15999999999, APPEL(accumuler, (long)t, 2, 3000000000, (long)rude_melanger), "L'accumulateur occupe 64 bits du début à la fin");
}

TEST(au_bord_du_tableau, "Aucune case lue après la dernière") {
    char *pages = mmap(NULL, 8192, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    mprotect(pages + 4096, 4096, PROT_NONE);
    int32_t *t = (int32_t *)(pages + 4096) - 3;
    memcpy(t, (int32_t[]){4, 5, 6}, 12);
    int32_t attendu[] = {12, 15, 18};
    APPEL(appliquer, (long)t, 3, (long)rude_tripler);
    EGAL_TABLEAU(attendu, t, 3, "La dernière case est traitée comme les autres");
    EGAL(96, APPEL(accumuler, (long)t, 3, 0, (long)rude_melanger), "accumuler s'arrête à la dernière case");
}
