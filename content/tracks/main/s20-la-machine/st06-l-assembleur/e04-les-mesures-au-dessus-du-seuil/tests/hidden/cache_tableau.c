#include <string.h>
#include <sys/mman.h>
#include "epreuve.h"

int64_t somme_mesures(const int32_t *t, size_t n);
size_t compter_au_dessus(const int32_t *t, size_t n, int32_t seuil);

/* Copie n cases tout au bout d'une page ; lire la case suivante arrête le programme. */
static const int32_t *au_bord(const int32_t *t, size_t n) {
    char *pages = mmap(NULL, 8192, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    mprotect(pages + 4096, 4096, PROT_NONE);
    int32_t *copie = (int32_t *)(pages + 4096) - n;
    memcpy(copie, t, n * sizeof *t);
    return copie;
}

TEST(vide, "Un tableau vide") {
    EGAL(0, APPEL(somme_mesures, 0, 0), "La somme d'un tableau vide est nulle");
    EGAL(0, APPEL(compter_au_dessus, 0, 0, -1), "Un tableau vide n'a aucune mesure au-dessus du seuil");
}

TEST(somme_large, "Une somme au-delà de 32 bits") {
    static const int32_t t[] = {2000000000, 2000000000, 2000000000, -1};
    EGAL(5999999999, APPEL(somme_mesures, (long)t, 4), "La somme est calculée sur 64 bits");
    static const int32_t u[] = {-2000000000, -2000000000, -2000000000};
    EGAL(-6000000000, APPEL(somme_mesures, (long)u, 3), "Une somme négative tient aussi sur 64 bits");
}

TEST(somme_bord, "La somme ne lit pas après la dernière case") {
    static const int32_t t[] = {4, 5, 6, 7, 8};
    EGAL(30, APPEL(somme_mesures, (long)au_bord(t, 5), 5), "Toutes les cases, et elles seules, sont additionnées");
    EGAL(8, APPEL(somme_mesures, (long)au_bord(t + 4, 1), 1), "Un tableau d'une seule case rend cette case");
}

TEST(compter_signe, "Compter avec des nombres signés") {
    static const int32_t t[] = {-5, -1, 0, 3, -5};
    EGAL(3, APPEL(compter_au_dessus, (long)t, 5, -5), "Les mesures et le seuil sont comparés avec leur signe");
    EGAL(1, APPEL(compter_au_dessus, (long)t, 5, 0), "Une mesure négative n'est pas au-dessus de zéro");
}

TEST(compter_strict, "Une mesure égale au seuil ne compte pas") {
    static const int32_t t[] = {9, 9, 9};
    EGAL(0, APPEL(compter_au_dessus, (long)t, 3, 9), "Une mesure égale au seuil n'est pas au-dessus");
    EGAL(3, APPEL(compter_au_dessus, (long)t, 3, 8), "Toutes les mesures plus grandes que le seuil comptent");
}

TEST(compter_moitie_haute, "La moitié haute du registre du seuil ne compte pas") {
    static const int32_t t[] = {3, 10, 7, 20};
    EGAL(2, APPEL(compter_au_dessus, (long)t, 4, 0x7777777700000007), "Seuls les 32 bits bas du seuil comptent");
}

TEST(compter_bord, "Le comptage ne lit pas après la dernière case") {
    static const int32_t t[] = {4, 5, 6, 7, 8};
    EGAL(4, APPEL(compter_au_dessus, (long)au_bord(t, 5), 5, 4), "La dernière case compte, et aucune autre après elle");
}
