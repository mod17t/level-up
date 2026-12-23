#include <math.h>
#include <string.h>

#include "epreuve.h"
#include "flottant.h"

static float float_de(uint32_t bits) {
    float x;
    memcpy(&x, &bits, sizeof x);
    return x;
}

TEST(champs_extremes, "Les champs quand tous les bits voisins sont à 1") {
    EGAL(0, champ_exposant(0x807FFFFFu), "L'exposant lu contient des bits d'un autre champ");
    EGAL(255, champ_exposant(0x7F800000u), "Un exposant dont tous les bits sont à 1 est mal lu");
    EGAL_HEXA(0, champ_fraction(0xFF800000u), "La fraction lue contient des bits d'un autre champ");
    EGAL_HEXA(0x7FFFFF, champ_fraction(0x007FFFFFu), "Une fraction dont tous les bits sont à 1 est mal lue");
    EGAL(1, champ_signe(0x80000000u), "Le signe se lit dans le bit le plus haut");
}

TEST(categories_limites, "Les catégories : les frontières et les deux signes") {
    EGAL(ZERO, classer(0x80000000u), "Le zéro négatif est aussi un zéro");
    EGAL(SOUS_NORMAL, classer(0x00000001u), "Un exposant nul avec une fraction non nulle a sa catégorie");
    EGAL(SOUS_NORMAL, classer(0x807FFFFFu), "Un exposant nul avec une fraction non nulle a sa catégorie");
    EGAL(NORMAL, classer(0x00800000u), "Le plus petit nombre normal est mal classé");
    EGAL(NORMAL, classer(0x7F7FFFFFu), "Le plus grand nombre fini est mal classé");
    EGAL(INFINI, classer(0xFF800000u), "L'infini négatif est aussi un infini");
    EGAL(PAS_UN_NOMBRE, classer(0x7FC00000u), "Un NaN est mal classé");
    EGAL(PAS_UN_NOMBRE, classer(0xFF800001u), "Un NaN peut avoir n'importe quel signe et n'importe quelle fraction non nulle");
}

TEST(valeurs_normales, "La valeur des nombres normaux") {
    EGAL((double) 0.1f, valeur(bits_de(0.1f)), "Un nombre dont la fraction est bien remplie est mal reconstruit");
    EGAL(16777216.0, valeur(bits_de(16777216.0f)), "Un grand nombre est mal reconstruit");
    EGAL((double) float_de(0x7F7FFFFFu), valeur(0x7F7FFFFFu), "Le plus grand nombre fini est mal reconstruit");
    EGAL((double) float_de(0x80800000u), valeur(0x80800000u), "Le plus petit nombre normal est mal reconstruit");
    uint32_t bits = 1;
    for (int i = 0; i < 2000; i++) {
        bits = bits * 1664525u + 1013904223u;
        if (((bits >> 23) & 0xFF) != 255) EGAL((double) float_de(bits), valeur(bits), "Un nombre fini quelconque est mal reconstruit");
    }
}

TEST(valeurs_petites, "La valeur de zéro et des sous-normaux") {
    EGAL(0.0, valeur(0x00000000u), "La valeur de zéro est fausse");
    EGAL(0.0, valeur(0x80000000u), "La valeur du zéro négatif est fausse");
    EGAL((double) float_de(0x00000001u), valeur(0x00000001u), "Le plus petit sous-normal est mal reconstruit");
    EGAL((double) float_de(0x807FFFFFu), valeur(0x807FFFFFu), "Un sous-normal négatif est mal reconstruit");
}
