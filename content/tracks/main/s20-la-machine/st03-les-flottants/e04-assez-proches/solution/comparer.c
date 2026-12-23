#include "comparer.h"

#include <math.h>

bool est_nan(double x) {
    return x != x;
}

bool dans_la_plage(double mesure, double mini, double maxi) {
    return mesure >= mini && mesure <= maxi;
}

bool proches(double a, double b, double absolue, double relative) {
    if (a == b) {
        return true;
    }
    if (fabs(a) == INFINITY || fabs(b) == INFINITY) {
        return false;
    }
    double plus_grand = fabs(a) > fabs(b) ? fabs(a) : fabs(b);
    double ecart = fabs(a - b);
    return ecart <= absolue || ecart <= relative * plus_grand;
}

size_t compter_proches(const double mesures[], size_t n, double cible, double absolue, double relative) {
    size_t compte = 0;
    for (size_t i = 0; i < n; i++) {
        if (proches(mesures[i], cible, absolue, relative)) {
            compte++;
        }
    }
    return compte;
}
