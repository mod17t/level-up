#include "trame.h"

#include <stdbool.h>

/* Marque et longueur avant le corps, somme de contrôle après. */
#define AVANT_CORPS 3
#define APRES_CORPS 1
/* Banc, instant et nombre de mesures, au début du corps. */
#define DEBUT_CORPS 7

static uint16_t lire_16(const uint8_t *o) {
    return (uint16_t)(((uint32_t)o[0] << 8) | o[1]);
}

static uint32_t lire_32(const uint8_t *o) {
    return ((uint32_t)lire_16(o) << 16) | lire_16(o + 2);
}

static uint8_t somme(const uint8_t *octets, size_t n) {
    uint8_t s = 0;
    for (size_t i = 0; i < n; i++) s = (uint8_t)(s + octets[i]);
    return s;
}

static bool corps_coherent(const uint8_t *corps, size_t longueur) {
    if (longueur < DEBUT_CORPS) return false;
    size_t nombre = corps[6];
    return nombre <= MESURES_MAX && longueur == DEBUT_CORPS + 2 * nombre;
}

enum resultat lire_trame(const uint8_t *octets, size_t taille, struct trame *trame, size_t *lus) {
    if (taille == 0) return TRAME_INCOMPLETE;
    if (octets[0] != MARQUE) return TRAME_SANS_MARQUE;
    if (taille < AVANT_CORPS) return TRAME_INCOMPLETE;

    size_t longueur = lire_16(octets + 1);
    size_t total = AVANT_CORPS + longueur + APRES_CORPS;
    if (taille < total) return TRAME_INCOMPLETE;
    if (somme(octets, total - 1) != octets[total - 1]) return TRAME_ABIMEE;

    const uint8_t *corps = octets + AVANT_CORPS;
    if (!corps_coherent(corps, longueur)) return TRAME_INCOHERENTE;

    trame->banc = lire_16(corps);
    trame->instant = lire_32(corps + 2);
    trame->nombre = corps[6];
    for (size_t i = 0; i < trame->nombre; i++) trame->tensions[i] = (int16_t)lire_16(corps + DEBUT_CORPS + 2 * i);
    *lus = total;
    return TRAME_LUE;
}

size_t lire_flux(const uint8_t *octets, size_t taille, struct trame *trames, size_t max, size_t *lus) {
    size_t nombre = 0;
    size_t position = 0;
    size_t avance = 0;
    while (nombre < max && lire_trame(octets + position, taille - position, &trames[nombre], &avance) == TRAME_LUE) {
        position += avance;
        nombre++;
    }
    *lus = position;
    return nombre;
}
