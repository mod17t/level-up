#ifndef SOMMES_H
#define SOMMES_H

#include <stddef.h>

float somme_float(const float t[], size_t n);
double erreur_du_total(const float t[], size_t n);
double somme_compensee(const double t[], size_t n);
double variance(const double t[], size_t n);

#endif
