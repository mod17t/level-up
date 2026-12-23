#include <stdlib.h>

#include "epreuve.h"
#include "sommes.h"

TEST(total_float, "Le total du banc") {
    float simples[] = {1.5f, 2.25f, 3.0f};
    EGAL(6.75f, somme_float(simples, 3), "somme_float({1.5, 2.25, 3}, 3)");
    float bloque[] = {16777216.0f, 1.0f, 1.0f, 1.0f};
    EGAL(16777216.0f, somme_float(bloque, 4), "somme_float({16777216, 1, 1, 1}, 4)");
}

TEST(erreur, "L'erreur du total") {
    float bloque[] = {16777216.0f, 1.0f, 1.0f, 1.0f};
    PROCHE(3.0, erreur_du_total(bloque, 4), 0.001, "erreur_du_total({16777216, 1, 1, 1}, 4)");
    float simples[] = {1.5f, 2.25f, 3.0f};
    PROCHE(0.0, erreur_du_total(simples, 3), 0.001, "erreur_du_total({1.5, 2.25, 3}, 3)");
}

TEST(compensee, "La somme compensée") {
    double simples[] = {1.5, 2.25, 3.0};
    EGAL(6.75, somme_compensee(simples, 3), "somme_compensee({1.5, 2.25, 3}, 3)");
    size_t n = 1000000;
    double *mesures = malloc(n * sizeof *mesures);
    for (size_t i = 0; i < n; i++) mesures[i] = 0.1;
    PROCHE(100000.0, somme_compensee(mesures, n), 1.1e-10, "Un million de mesures de 0.1");
    free(mesures);
}

TEST(dispersion, "La variance") {
    double petites[] = {4, 7, 13, 16};
    PROCHE(22.5, variance(petites, 4), 1e-6, "variance({4, 7, 13, 16}, 4)");
    double grandes[] = {1000000004, 1000000007, 1000000013, 1000000016};
    PROCHE(22.5, variance(grandes, 4), 1e-6, "variance({1000000004, 1000000007, 1000000013, 1000000016}, 4)");
}
