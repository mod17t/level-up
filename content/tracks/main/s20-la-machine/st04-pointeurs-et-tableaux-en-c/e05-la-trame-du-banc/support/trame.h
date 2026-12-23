#ifndef TRAME_H
#define TRAME_H

#include <stddef.h>
#include <stdint.h>

#define MARQUE 0xB4        /* premier octet de toute trame */
#define MESURES_MAX 16     /* nombre maximal de mesures dans une trame */

enum resultat {
    TRAME_LUE,
    TRAME_SANS_MARQUE,
    TRAME_INCOMPLETE,
    TRAME_ABIMEE,
    TRAME_INCOHERENTE
};

struct trame {
    uint16_t banc;
    uint32_t instant;
    size_t nombre;                      /* nombre de tensions reçues */
    int16_t tensions[MESURES_MAX];      /* en millivolts */
};

enum resultat lire_trame(const uint8_t *octets, size_t taille, struct trame *trame, size_t *lus);
size_t lire_flux(const uint8_t *octets, size_t taille, struct trame *trames, size_t max, size_t *lus);

#endif
