/* Fabrique des trames pour les tests. */
#ifndef FABRIQUE_H
#define FABRIQUE_H

#include "trame.h"

/* Nom d'un résultat, pour des messages lisibles. */
const char *nom_resultat(enum resultat r);

/* Écrit marque, longueur, corps et somme de contrôle dans un bloc de la taille exacte, à libérer. */
uint8_t *emballer(const uint8_t *corps, size_t longueur, size_t *taille);

/* Trame bien formée de `nombre` tensions, dans un bloc de la taille exacte, à libérer. */
uint8_t *fabriquer(uint16_t banc, uint32_t instant, const int16_t *tensions, size_t nombre, size_t *taille);

/* Refait la somme de contrôle d'une trame modifiée. */
void ressommer(uint8_t *octets, size_t taille);

#endif
