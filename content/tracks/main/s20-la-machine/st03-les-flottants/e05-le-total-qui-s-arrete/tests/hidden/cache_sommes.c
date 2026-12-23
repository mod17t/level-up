#include <math.h>
#include <stdlib.h>

#include "epreuve.h"
#include "sommes.h"

TEST(vides, "Un tableau vide") {
    float *f = malloc(sizeof *f);
    double *d = malloc(sizeof *d);
    f[0] = 7.0f;
    d[0] = 7.0;
    EGAL(0.0f, somme_float(f, 0), "Sans mesure, le total est nul");
    EGAL(0.0, erreur_du_total(f, 0), "Sans mesure, l'erreur est nulle");
    EGAL(0.0, somme_compensee(d, 0), "Sans mesure, la somme compensée est nulle");
    free(f);
    free(d);
}

TEST(total_ordre, "Le total du banc : en float, de la première à la dernière") {
    float petites_devant[] = {1.0f, 1.0f, 1.0f, 16777216.0f};
    EGAL(16777220.0f, somme_float(petites_devant, 4), "Le total ne refait pas le calcul du banc, dans l'ordre et en float");
    size_t n = 100000;
    float *t = malloc(n * sizeof *t);
    float attendu = 0.0f;
    for (size_t i = 0; i < n; i++) {
        t[i] = 0.1f + (float) (i % 7);
        attendu += t[i];
    }
    EGAL(attendu, somme_float(t, n), "Le total ne refait pas le calcul du banc, dans l'ordre et en float");
    free(t);
}

TEST(erreur_grande, "L'erreur du total : positive dans les deux sens") {
    size_t n = 1000000;
    float *t = malloc(n * sizeof *t);
    for (size_t i = 0; i < n; i++) t[i] = 0.1f;
    PROCHE(fabs(somme_float(t, n) - 1e6 * (double) 0.1f), erreur_du_total(t, n), 0.001, "L'erreur d'un long total est mal mesurée");
    VRAI(erreur_du_total(t, n) > 900.0, "L'erreur d'un long total est mal mesurée");
    free(t);
    float trop_petit[] = {8388608.0f, 0.25f, 0.25f};
    PROCHE(0.5, erreur_du_total(trop_petit, 3), 0.001, "L'erreur est un écart positif, même quand le total est trop petit");
}

TEST(compensee_longue, "La somme compensée : petites mesures et grand total") {
    size_t n = 1001;
    double *t = malloc(n * sizeof *t);
    t[0] = 1e16;
    for (size_t i = 1; i < n; i++) t[i] = 1.0;
    PROCHE(10000000000001000.0, somme_compensee(t, n), 10.0, "De petites mesures ajoutées à un grand total sont perdues");
    free(t);
    n = 1000000;
    t = malloc(n * sizeof *t);
    for (size_t i = 0; i < n; i++) t[i] = 1.0 / 3.0 + (double) (i % 10) / 7.0;
    /* 100 000 fois (10 / 3 + 45 / 7) */
    PROCHE(100000.0 * (205.0 / 21.0), somme_compensee(t, n), 1.2e-9, "La somme d'un million de mesures n'est pas assez précise");
    free(t);
}

TEST(variance_limites, "La variance : une mesure, mesures égales, grandes mesures") {
    double *t = malloc(sizeof *t);
    t[0] = 1e9;
    PROCHE(0.0, variance(t, 1), 1e-6, "Une seule mesure n'a aucune dispersion");
    free(t);
    double egales[] = {3e8, 3e8, 3e8};
    PROCHE(0.0, variance(egales, 3), 1e-6, "Des mesures toutes égales n'ont aucune dispersion");
    double negatives[] = {-4, -7, -13, -16};
    PROCHE(22.5, variance(negatives, 4), 1e-6, "Des mesures négatives ont aussi une dispersion");
    size_t n = 100000;
    t = malloc(n * sizeof *t);
    for (size_t i = 0; i < n; i++) t[i] = i % 2 == 0 ? 1e9 + 1.0 : 1e9 - 1.0;
    PROCHE(1.0, variance(t, n), 1e-6, "La variance d'une longue série de grandes mesures presque égales est fausse");
    free(t);
}
