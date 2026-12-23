#include "tests/fabrique.h"

#include <stdlib.h>

const char *nom_resultat(enum resultat r) {
    switch (r) {
        case TRAME_LUE: return "TRAME_LUE";
        case TRAME_SANS_MARQUE: return "TRAME_SANS_MARQUE";
        case TRAME_INCOMPLETE: return "TRAME_INCOMPLETE";
        case TRAME_ABIMEE: return "TRAME_ABIMEE";
        case TRAME_INCOHERENTE: return "TRAME_INCOHERENTE";
        default: return "une autre valeur";
    }
}

void ressommer(uint8_t *octets, size_t taille) {
    unsigned s = 0;
    for (size_t i = 0; i + 1 < taille; i++) s += octets[i];
    octets[taille - 1] = (uint8_t)(s & 255);
}

uint8_t *emballer(const uint8_t *corps, size_t longueur, size_t *taille) {
    *taille = longueur + 4;
    uint8_t *o = malloc(*taille);
    if (!o) exit(3);
    o[0] = MARQUE;
    o[1] = (uint8_t)(longueur >> 8);
    o[2] = (uint8_t)(longueur & 255);
    for (size_t i = 0; i < longueur; i++) o[3 + i] = corps[i];
    ressommer(o, *taille);
    return o;
}

uint8_t *fabriquer(uint16_t banc, uint32_t instant, const int16_t *tensions, size_t nombre, size_t *taille) {
    uint8_t corps[7 + 2 * 255];
    corps[0] = (uint8_t)(banc >> 8);
    corps[1] = (uint8_t)(banc & 255);
    for (int i = 0; i < 4; i++) corps[2 + i] = (uint8_t)(instant >> (24 - 8 * i));
    corps[6] = (uint8_t)nombre;
    for (size_t i = 0; i < nombre; i++) {
        uint16_t bits = (uint16_t)tensions[i];
        corps[7 + 2 * i] = (uint8_t)(bits >> 8);
        corps[8 + 2 * i] = (uint8_t)(bits & 255);
    }
    return emballer(corps, 7 + 2 * nombre, taille);
}
