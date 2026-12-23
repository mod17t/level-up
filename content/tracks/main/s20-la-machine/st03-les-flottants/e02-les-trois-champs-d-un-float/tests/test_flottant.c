#include <math.h>

#include "epreuve.h"
#include "flottant.h"

TEST(champs, "Les champs de 6,5") {
    EGAL(0, champ_signe(bits_de(6.5f)), "champ_signe(bits_de(6.5f))");
    EGAL(129, champ_exposant(bits_de(6.5f)), "champ_exposant(bits_de(6.5f))");
    EGAL_HEXA(0x500000, champ_fraction(bits_de(6.5f)), "champ_fraction(bits_de(6.5f))");
}

TEST(champs_negatif, "Les champs de -0,75") {
    EGAL(1, champ_signe(bits_de(-0.75f)), "champ_signe(bits_de(-0.75f))");
    EGAL(126, champ_exposant(bits_de(-0.75f)), "champ_exposant(bits_de(-0.75f))");
    EGAL_HEXA(0x400000, champ_fraction(bits_de(-0.75f)), "champ_fraction(bits_de(-0.75f))");
}

TEST(categories, "Les catégories") {
    EGAL(ZERO, classer(bits_de(0.0f)), "La catégorie de 0,0 (0 pour ZERO, 1 pour SOUS_NORMAL, 2 pour NORMAL…)");
    EGAL(NORMAL, classer(bits_de(6.5f)), "La catégorie de 6,5 (0 pour ZERO, 1 pour SOUS_NORMAL, 2 pour NORMAL…)");
    EGAL(INFINI, classer(bits_de(INFINITY)), "La catégorie de l'infini (3 pour INFINI, 4 pour PAS_UN_NOMBRE)");
}

TEST(valeurs, "La valeur") {
    EGAL(6.5, valeur(bits_de(6.5f)), "valeur(bits_de(6.5f))");
    EGAL(-0.75, valeur(bits_de(-0.75f)), "valeur(bits_de(-0.75f))");
    EGAL(1.0, valeur(bits_de(1.0f)), "valeur(bits_de(1.0f))");
}
