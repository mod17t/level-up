#include "sommes.h"

#include <math.h>

float somme_float(const float t[], size_t n) {
    float total = 0.0f;
    for (size_t i = 0; i < n; i++) {
        total += t[i];
    }
    return total;
}

double erreur_du_total(const float t[], size_t n) {
    double reference = 0.0;
    for (size_t i = 0; i < n; i++) {
        reference += t[i];
    }
    return fabs(somme_float(t, n) - reference);
}

double somme_compensee(const double t[], size_t n) {
    double total = 0.0;
    double manque = 0.0;
    for (size_t i = 0; i < n; i++) {
        double a_ajouter = t[i] + manque;
        double nouveau = total + a_ajouter;
        double ajoute = nouveau - total;
        manque = a_ajouter - ajoute;
        total = nouveau;
    }
    return total;
}

double variance(const double t[], size_t n) {
    double moyenne = somme_compensee(t, n) / (double) n;
    double carres = 0.0;
    for (size_t i = 0; i < n; i++) {
        double ecart = t[i] - moyenne;
        carres += ecart * ecart;
    }
    return carres / (double) n;
}
