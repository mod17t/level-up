#include "flottant.h"

unsigned champ_signe(uint32_t bits) {
    return bits >> 31;
}

unsigned champ_exposant(uint32_t bits) {
    return (bits >> 23) & 0xFF;
}

uint32_t champ_fraction(uint32_t bits) {
    return bits & 0x7FFFFF;
}

enum categorie classer(uint32_t bits) {
    unsigned exposant = champ_exposant(bits);
    uint32_t fraction = champ_fraction(bits);
    if (exposant == 0) {
        return fraction == 0 ? ZERO : SOUS_NORMAL;
    }
    if (exposant == 255) {
        return fraction == 0 ? INFINI : PAS_UN_NOMBRE;
    }
    return NORMAL;
}

double valeur(uint32_t bits) {
    double resultat = champ_fraction(bits) / 8388608.0;   // 2 puissance 23
    int exposant = (int) champ_exposant(bits) - 127;
    if (champ_exposant(bits) == 0) {
        exposant = -126;
    } else {
        resultat += 1.0;
    }
    while (exposant > 0) {
        resultat *= 2.0;
        exposant--;
    }
    while (exposant < 0) {
        resultat /= 2.0;
        exposant++;
    }
    return champ_signe(bits) == 1 ? -resultat : resultat;
}
