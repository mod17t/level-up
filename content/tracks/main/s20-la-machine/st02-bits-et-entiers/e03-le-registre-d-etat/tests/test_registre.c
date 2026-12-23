#include "epreuve.h"
#include "registre.h"

TEST(masques, "Les masques") {
    EGAL_HEXA(0x1, masque(1), "masque(1)");
    EGAL_HEXA(0xF, masque(4), "masque(4)");
    EGAL_HEXA(0xFF, masque(8), "masque(8)");
}

TEST(lecture, "Lire un champ non signé") {
    EGAL(10, lire_champ(0x00005A2C, 8, 4), "Le mode de 0x00005A2C");
    EGAL(1, lire_champ(0x00005A2C, 12, 1), "L'alarme de 0x00005A2C");
    EGAL(2, lire_champ(0x00005A2C, 13, 19), "Les redémarrages de 0x00005A2C");
}

TEST(lecture_signee, "Lire un champ signé") {
    EGAL(-1, lire_champ_signe(0x000000FF, 0, 8), "La température de 0x000000FF");
    EGAL(44, lire_champ_signe(0x00005A2C, 0, 8), "La température de 0x00005A2C");
    EGAL(-3, lire_champ_signe(0x00000D00, 8, 4), "Le champ de 4 bits 1101");
}

TEST(ecriture, "Écrire un champ") {
    EGAL_HEXA(0x0000532C, ecrire_champ(0x00005A2C, 8, 4, 3), "Le mode 3 dans 0x00005A2C");
    EGAL_HEXA(0x00005AFF, ecrire_champ(0x00005A2C, 0, 8, 255), "Huit bits à 1 dans la température de 0x00005A2C");
}
