#include "epreuve.h"
#include "banc.h"
#include "boucles.h"

static int32_t mesure(size_t i, size_t j) {
    return (int32_t)((i * 7919 + j * 104729) % 2003) - 1000;
}

/* Un peu de vide autour de chaque tableau, pour voir les écritures perdues ; des tableaux alignés sur une ligne de cache si on le demande. */
struct plan {
    struct memoire *m;
    size_t carte;
    size_t resultat;
    size_t fin;
};

static struct plan preparer(size_t lignes, size_t colonnes, size_t taille_resultat, bool aligner) {
    struct plan p;
    p.carte = aligner ? 16 : 5;
    p.resultat = p.carte + lignes * colonnes + (aligner ? 16 : 3);
    p.fin = p.resultat + taille_resultat + 7;
    p.m = banc_creer(p.fin);
    for (size_t i = 0; i < lignes; i++) {
        for (size_t j = 0; j < colonnes; j++) {
            banc_poser(p.m, p.carte + i * colonnes + j, mesure(i, j));
        }
    }
    return p;
}

static void verifier_le_reste(struct plan p, size_t lignes, size_t colonnes, size_t taille_resultat) {
    for (size_t i = 0; i < lignes; i++) {
        for (size_t j = 0; j < colonnes; j++) {
            EGAL(mesure(i, j), banc_regarder(p.m, p.carte + i * colonnes + j), "La carte de départ ne doit pas être modifiée");
        }
    }
    for (size_t k = 0; k < p.fin; k++) {
        bool dans_carte = k >= p.carte && k < p.carte + lignes * colonnes;
        bool dans_resultat = k >= p.resultat && k < p.resultat + taille_resultat;
        if (!dans_carte && !dans_resultat) {
            EGAL(-777, banc_regarder(p.m, k), "Rien ne doit être écrit en dehors du résultat");
        }
    }
}

static size_t essayer_sommes(size_t lignes, size_t colonnes, bool aligner) {
    struct plan p = preparer(lignes, colonnes, colonnes, aligner);
    sommes_par_colonne(p.m, p.carte, p.resultat, lignes, colonnes);
    for (size_t j = 0; j < colonnes; j++) {
        int32_t total = 0;
        for (size_t i = 0; i < lignes; i++) {
            total += mesure(i, j);
        }
        EGAL(total, banc_regarder(p.m, p.resultat + j), "La somme d'une colonne est fausse pour certaines dimensions");
    }
    verifier_le_reste(p, lignes, colonnes, colonnes);
    size_t defauts = banc_defauts(p.m);
    banc_detruire(p.m);
    return defauts;
}

static size_t essayer_transposition(size_t lignes, size_t colonnes, bool aligner) {
    struct plan p = preparer(lignes, colonnes, lignes * colonnes, aligner);
    transposer(p.m, p.carte, p.resultat, lignes, colonnes);
    for (size_t i = 0; i < lignes; i++) {
        for (size_t j = 0; j < colonnes; j++) {
            EGAL(mesure(i, j), banc_regarder(p.m, p.resultat + j * lignes + i), "Une case de la carte transposée est fausse pour certaines dimensions");
        }
    }
    verifier_le_reste(p, lignes, colonnes, lignes * colonnes);
    VRAI(banc_max_en_main(p.m) <= 16, "Trop de nombres ont été lus sans être encore écrits");
    size_t defauts = banc_defauts(p.m);
    banc_detruire(p.m);
    return defauts;
}

static const size_t DIMENSIONS[][2] = {{1, 1}, {1, 40}, {40, 1}, {3, 50}, {50, 3}, {17, 33}, {31, 16}, {16, 31}, {47, 65}, {20, 20}};

TEST(sommes_justes, "Sommes : toutes sortes de dimensions") {
    for (size_t k = 0; k < sizeof DIMENSIONS / sizeof DIMENSIONS[0]; k++) {
        essayer_sommes(DIMENSIONS[k][0], DIMENSIONS[k][1], false);
    }
}

TEST(transpositions_justes, "Transposition : toutes sortes de dimensions") {
    for (size_t k = 0; k < sizeof DIMENSIONS / sizeof DIMENSIONS[0]; k++) {
        essayer_transposition(DIMENSIONS[k][0], DIMENSIONS[k][1], false);
    }
}

TEST(cartes_vides, "Cartes sans aucune case") {
    essayer_sommes(0, 5, false);
    essayer_sommes(5, 0, false);
    essayer_transposition(0, 5, false);
    essayer_transposition(5, 0, false);
}

TEST(peu_de_defauts_sommes, "Sommes : peu de défauts sur d'autres tailles") {
    static const size_t tailles[][2] = {{128, 16}, {64, 128}, {128, 32}, {16, 128}};
    for (size_t k = 0; k < sizeof tailles / sizeof tailles[0]; k++) {
        size_t minimum = (tailles[k][0] * tailles[k][1] + tailles[k][1]) / 16;
        size_t defauts = essayer_sommes(tailles[k][0], tailles[k][1], true);
        VRAI(2 * defauts <= 3 * minimum, "Les sommes dépassent 1,5 fois le minimum de défauts pour une autre taille de carte");
    }
}

TEST(peu_de_defauts_transposition, "Transposition : peu de défauts sur d'autres tailles") {
    static const size_t tailles[][2] = {{128, 128}, {128, 32}, {32, 128}, {64, 128}, {16, 128}, {128, 16}};
    for (size_t k = 0; k < sizeof tailles / sizeof tailles[0]; k++) {
        size_t minimum = 2 * tailles[k][0] * tailles[k][1] / 16;
        size_t defauts = essayer_transposition(tailles[k][0], tailles[k][1], true);
        VRAI(2 * defauts <= 3 * minimum, "La transposition dépasse 1,5 fois le minimum de défauts pour une autre taille de carte");
    }
}
