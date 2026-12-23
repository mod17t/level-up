#include "epreuve.h"
#include "p8o.h"

/* Le fichier de l'énoncé. */
static const uint8_t DOUBLER[] = {
    'P', '8', 'O', '1', 7, 2, 1,
    0x20, 0x00, 0x50, 0x00, 0xD0, 0x00, 0x15,
    'd', 'o', 'u', 'b', 'l', 'e', 'r', 0, 1, 0,
    'r', 'e', 's', 'e', 'r', 'v', 'e', 0, 0, 6,
    1, 1,
};

TEST(ouvrir_exemple, "Le fichier de l'énoncé s'ouvre") {
    struct module m;
    EGAL(LECTURE_OK, module_ouvrir(&m, DOUBLER, sizeof DOUBLER), "ce que rend module_ouvrir");
    EGAL(7u, m.taille_code, "taille_code");
    EGAL(2u, m.nb_symboles, "nb_symboles");
    EGAL(1u, m.nb_relocations, "nb_relocations");
    EGAL_HEXA(0x20, m.code[0], "le premier octet du code");
}

TEST(symboles_exemple, "Les deux symboles de l'énoncé") {
    struct module m;
    EGAL(LECTURE_OK, module_ouvrir(&m, DOUBLER, sizeof DOUBLER), "ce que rend module_ouvrir");
    struct symbole s = module_symbole(&m, 0);
    EGAL_TEXTE("doubler", s.nom, "le nom du symbole 0");
    EGAL(SYMBOLE_EXPORTE, s.genre, "le genre du symbole 0");
    EGAL(0, s.valeur, "la valeur du symbole 0");
    s = module_symbole(&m, 1);
    EGAL_TEXTE("reserve", s.nom, "le nom du symbole 1");
    EGAL(SYMBOLE_LOCAL, s.genre, "le genre du symbole 1");
    EGAL(6, s.valeur, "la valeur du symbole 1");
}

TEST(relocation_exemple, "La relocation de l'énoncé") {
    struct module m;
    EGAL(LECTURE_OK, module_ouvrir(&m, DOUBLER, sizeof DOUBLER), "ce que rend module_ouvrir");
    struct relocation r = module_relocation(&m, 0);
    EGAL(1, r.position, "la position de la relocation 0");
    EGAL(1, r.symbole, "le numéro de symbole de la relocation 0");
}

TEST(refus_simples, "Mauvaise signature, fichier coupé") {
    struct module m;
    uint8_t copie[sizeof DOUBLER];
    for (size_t i = 0; i < sizeof DOUBLER; i++) copie[i] = DOUBLER[i];
    copie[3] = '2';
    EGAL(LECTURE_SIGNATURE, module_ouvrir(&m, copie, sizeof copie), "signature P8O2");
    EGAL(LECTURE_TAILLE, module_ouvrir(&m, DOUBLER, sizeof DOUBLER - 1), "un octet de moins");
}
