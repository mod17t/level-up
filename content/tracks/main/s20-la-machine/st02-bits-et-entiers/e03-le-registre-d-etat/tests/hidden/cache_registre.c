#include "epreuve.h"
#include "registre.h"

/* Le champ calculé bit par bit, pour comparer. */
static uint32_t temoin(uint32_t registre, unsigned debut, unsigned largeur) {
    uint32_t champ = 0;
    for (unsigned i = 0; i < largeur; i++)
        if ((registre >> (debut + i)) & 1u) champ |= 1u << i;
    return champ;
}

TEST(masques_limites, "Les masques : de 1 à 32 bits") {
    for (unsigned largeur = 1; largeur <= 32; largeur++) EGAL_HEXA(temoin(0xFFFFFFFFu, 0, largeur), masque(largeur), "Le masque est faux pour l'une des largeurs permises");
}

TEST(lecture_partout, "Lire un champ non signé, partout dans le registre") {
    uint32_t registre = 0xC3A596F1u;
    for (unsigned debut = 0; debut < 32; debut++)
        for (unsigned largeur = 1; debut + largeur <= 32; largeur++)
            EGAL_HEXA(temoin(registre, debut, largeur), lire_champ(registre, debut, largeur), "Un champ non signé est mal lu quelque part dans le registre");
}

TEST(lecture_signee_limites, "Lire un champ signé : le bit de signe et les extrêmes") {
    EGAL(-128, lire_champ_signe(0x00000080, 0, 8), "Le plus petit nombre de 8 bits est mal lu");
    EGAL(127, lire_champ_signe(0x0000007F, 0, 8), "Le plus grand nombre de 8 bits est mal lu");
    EGAL(-1, lire_champ_signe(0x00001000, 12, 1), "Avec un seul bit, ce bit est le bit de signe");
    EGAL(-4, lire_champ_signe(0x80000000u, 29, 3), "Un champ signé tout en haut du registre est mal lu");
    EGAL(5, lire_champ_signe(0xFFFFFFA5u, 0, 4), "Seul le bit de signe du champ compte, pas les bits de ses voisins");
    EGAL(INT32_MIN, lire_champ_signe(0x80000000u, 0, 32), "Un champ signé de 32 bits est mal lu");
    EGAL(INT32_MAX, lire_champ_signe(0x7FFFFFFFu, 0, 32), "Un champ signé de 32 bits est mal lu");
}

TEST(ecriture_voisins, "Écrire un champ sans toucher aux autres bits") {
    uint32_t registre = 0x69D25A3Cu;
    for (unsigned debut = 0; debut < 32; debut++)
        for (unsigned largeur = 1; debut + largeur <= 32; largeur++) {
            uint32_t apres = ecrire_champ(registre, debut, largeur, 0x5u);
            EGAL_HEXA(temoin(0x5u, 0, largeur), temoin(apres, debut, largeur), "Le champ écrit ne contient pas la valeur demandée");
            if (debut > 0) EGAL_HEXA(temoin(registre, 0, debut), temoin(apres, 0, debut), "Écrire un champ a changé des bits à sa droite");
            if (debut + largeur < 32)
                EGAL_HEXA(registre >> (debut + largeur), apres >> (debut + largeur), "Écrire un champ a changé des bits à sa gauche");
        }
}

TEST(ecriture_trop_grande, "Écrire une valeur trop grande pour le champ") {
    EGAL_HEXA(0xABCD2CEFu, ecrire_champ(0xABCD00EFu, 8, 8, 300), "Une valeur trop grande déborde sur les voisins, ou est mal coupée");
    EGAL_HEXA(0xFFFF0FFFu, ecrire_champ(0xFFFFFFFFu, 12, 4, 0xF0), "Une valeur trop grande déborde sur les voisins, ou est mal coupée");
}
