#include "flottant.h"

unsigned champ_signe(uint32_t bits) {
    return bits >> 31;
}

unsigned champ_exposant(uint32_t bits) {
    // À compléter : 8 bits, juste après le signe.
    (void) bits;
    return 0;
}

uint32_t champ_fraction(uint32_t bits) {
    // À compléter : les 23 bits du bas.
    (void) bits;
    return 0;
}

enum categorie classer(uint32_t bits) {
    unsigned exposant = champ_exposant(bits);
    uint32_t fraction = champ_fraction(bits);
    if (exposant == 0 && fraction == 0) {
        return ZERO;
    }
    // À compléter : les quatre autres catégories.
    return NORMAL;
}

double valeur(uint32_t bits) {
    double resultat = 0.0;
    // À compléter : le nombre devant la puissance de 2, puis la puissance de 2, puis le signe.
    (void) bits;
    return resultat;
}
