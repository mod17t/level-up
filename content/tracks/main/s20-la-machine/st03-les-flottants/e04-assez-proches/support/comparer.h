#ifndef COMPARER_H
#define COMPARER_H

#include <stdbool.h>
#include <stddef.h>

bool est_nan(double x);
bool dans_la_plage(double mesure, double mini, double maxi);
bool proches(double a, double b, double absolue, double relative);
size_t compter_proches(const double mesures[], size_t n, double cible, double absolue, double relative);

#endif
