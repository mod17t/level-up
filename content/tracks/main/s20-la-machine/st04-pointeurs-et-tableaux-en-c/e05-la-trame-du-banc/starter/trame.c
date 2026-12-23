#include "trame.h"

enum resultat lire_trame(const uint8_t *octets, size_t taille, struct trame *trame, size_t *lus) {
    (void)octets;
    (void)taille;
    (void)trame;
    (void)lus;
    return TRAME_INCOMPLETE;
}

size_t lire_flux(const uint8_t *octets, size_t taille, struct trame *trames, size_t max, size_t *lus) {
    (void)octets;
    (void)taille;
    (void)trames;
    (void)max;
    (void)lus;
    return 0;
}
