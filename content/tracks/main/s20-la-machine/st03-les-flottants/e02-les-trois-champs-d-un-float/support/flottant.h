#ifndef FLOTTANT_H
#define FLOTTANT_H

#include <stdint.h>

enum categorie { ZERO, SOUS_NORMAL, NORMAL, INFINI, PAS_UN_NOMBRE };

/* Fournie : les 32 bits d'un float, dans un entier. */
uint32_t bits_de(float x);

/* À écrire dans flottant.c. */
unsigned champ_signe(uint32_t bits);
unsigned champ_exposant(uint32_t bits);
uint32_t champ_fraction(uint32_t bits);
enum categorie classer(uint32_t bits);
double valeur(uint32_t bits);

#endif
