#include "comparer.h"

#include <math.h>

bool est_nan(double x) {
    // À compléter.
    (void) x;
    return false;
}

/* La version actuelle du banc : elle accepte une mesure NaN. */
bool dans_la_plage(double mesure, double mini, double maxi) {
    return !(mesure < mini || mesure > maxi);
}

bool proches(double a, double b, double absolue, double relative) {
    // À compléter : la tolérance relative, puis les infinis.
    (void) relative;
    return fabs(a - b) <= absolue;
}

size_t compter_proches(const double mesures[], size_t n, double cible, double absolue, double relative) {
    size_t compte = 0;
    (void) mesures;
    (void) cible;
    (void) absolue;
    (void) relative;
    for (size_t i = 0; i < n; i++) {
        // À compléter : ne compter que les mesures proches de la cible.
        compte++;
    }
    return compte;
}
