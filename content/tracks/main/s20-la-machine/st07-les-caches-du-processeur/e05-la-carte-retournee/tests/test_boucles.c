#include "epreuve.h"
#include "banc.h"
#include "boucles.h"

static int32_t mesure(size_t i, size_t j) {
    return (int32_t)(100 * i + j);
}

TEST(petites_sommes, "Sommes par colonne d'une carte de 2 lignes et 3 colonnes") {
    struct memoire *m = banc_creer(9);
    const int32_t carte[] = {1, 2, 3, 10, 20, 30};
    for (size_t k = 0; k < 6; k++) {
        banc_poser(m, k, carte[k]);
    }
    sommes_par_colonne(m, 0, 6, 2, 3);
    const int32_t totaux[] = {11, 22, 33};
    for (size_t j = 0; j < 3; j++) {
        EGAL(totaux[j], banc_regarder(m, 6 + j), "carte {1, 2, 3} {10, 20, 30} : somme de la colonne %zu", j);
    }
    banc_detruire(m);
}

TEST(petite_transposition, "Transposition d'une carte de 2 lignes et 3 colonnes") {
    struct memoire *m = banc_creer(12);
    const int32_t carte[] = {1, 2, 3, 10, 20, 30};
    for (size_t k = 0; k < 6; k++) {
        banc_poser(m, k, carte[k]);
    }
    transposer(m, 0, 6, 2, 3);
    const int32_t attendu[] = {1, 10, 2, 20, 3, 30};
    for (size_t k = 0; k < 6; k++) {
        EGAL(attendu[k], banc_regarder(m, 6 + k), "carte {1, 2, 3} {10, 20, 30} transposée : case %zu", k);
    }
    banc_detruire(m);
}

TEST(defauts_des_sommes, "Sommes d'une carte de 64 × 64 : au plus 390 défauts") {
    struct memoire *m = banc_creer(64 * 64 + 64);
    for (size_t k = 0; k < 64 * 64; k++) {
        banc_poser(m, k, mesure(k / 64, k % 64));
    }
    sommes_par_colonne(m, 0, 64 * 64, 64, 64);
    for (size_t j = 0; j < 64; j++) {
        EGAL((int32_t)(100 * 2016 + 64 * j), banc_regarder(m, 64 * 64 + j), "somme de la colonne %zu", j);
    }
    VRAI(banc_defauts(m) <= 390, "tes sommes font %zu défauts de cache, le seuil est 390", banc_defauts(m));
    banc_detruire(m);
}

TEST(defauts_de_la_transposition, "Transposition d'une carte de 64 × 64 : au plus 768 défauts") {
    struct memoire *m = banc_creer(2 * 64 * 64);
    for (size_t k = 0; k < 64 * 64; k++) {
        banc_poser(m, k, mesure(k / 64, k % 64));
    }
    transposer(m, 0, 64 * 64, 64, 64);
    for (size_t k = 0; k < 64 * 64; k++) {
        EGAL(mesure(k % 64, k / 64), banc_regarder(m, 64 * 64 + k), "case %zu de la carte transposée", k);
    }
    VRAI(banc_defauts(m) <= 768, "ta transposition fait %zu défauts de cache, le seuil est 768", banc_defauts(m));
    VRAI(banc_max_en_main(m) <= 16, "ta fonction a eu jusqu'à %zu nombres lus et pas encore écrits, le maximum est 16", banc_max_en_main(m));
    banc_detruire(m);
}
