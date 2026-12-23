#include "epreuve.h"

int64_t maximum(int64_t a, int64_t b);
int64_t absolue(int64_t x);
uint32_t maximum_naturels(uint32_t a, uint32_t b);

TEST(maximum_negatifs, "Le plus grand de deux nombres négatifs") {
    EGAL(-2, APPEL(maximum, -2, -9), "Entre deux négatifs, le plus grand est le plus proche de zéro");
    EGAL(-2, APPEL(maximum, -9, -2), "L'ordre des arguments ne change pas le plus grand");
    EGAL(-5, APPEL(maximum, -5, -5), "Deux nombres égaux rendent leur valeur commune");
}

TEST(maximum_grands, "Le plus grand sur 64 bits") {
    EGAL(6000000000, APPEL(maximum, 6000000000, 7), "Les deux nombres occupent 64 bits, pas 32");
    EGAL(1, APPEL(maximum, -6000000000, 1), "Un négatif de 64 bits est plus petit que tout positif");
}

TEST(absolue_bornes, "Valeur absolue : zéro et grands nombres") {
    EGAL(0, APPEL(absolue, 0), "Zéro n'a pas de signe à retirer");
    EGAL(6000000000, APPEL(absolue, -6000000000), "La valeur absolue travaille sur 64 bits");
    EGAL(6000000001, APPEL(absolue, 6000000001), "Un grand nombre positif ne change pas");
}

TEST(naturels_grands, "Nombres non signés au-delà de deux milliards") {
    EGAL(4000000000u, (uint32_t)APPEL(maximum_naturels, 4000000000, 1), "Ces nombres sont comparés sans signe");
    EGAL(4000000000u, (uint32_t)APPEL(maximum_naturels, 1, 4000000000), "Ces nombres sont comparés sans signe, dans les deux ordres");
}

TEST(naturels_moitie_haute, "La moitié haute des registres ne compte pas") {
    EGAL(8u, (uint32_t)APPEL(maximum_naturels, 0x7777777700000003, 8), "Seuls les 32 bits bas du premier argument comptent");
    EGAL(8u, (uint32_t)APPEL(maximum_naturels, 8, 0x7777777700000003), "Seuls les 32 bits bas du second argument comptent");
}
