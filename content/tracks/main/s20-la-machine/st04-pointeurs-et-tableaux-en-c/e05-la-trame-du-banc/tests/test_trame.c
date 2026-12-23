#include "epreuve.h"
#include "tests/fabrique.h"
#include "trame.h"

/* La trame de l'énoncé : banc 3, instant 256, tensions 1200 et -5. */
static const uint8_t EXEMPLE[] = {0xB4, 0x00, 0x0B, 0x00, 0x03, 0x00, 0x00, 0x01, 0x00, 0x02, 0x04, 0xB0, 0xFF, 0xFB, 0x73};

TEST(exemple, "La trame de l'énoncé") {
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_LUE", nom_resultat(lire_trame(EXEMPLE, sizeof EXEMPLE, &t, &lus)), "résultat pour la trame de l'énoncé");
    EGAL(15, lus, "octets lus dans la trame de l'énoncé");
    EGAL(3, t.banc, "numéro du banc");
    EGAL(256u, t.instant, "instant de la trame");
    EGAL(2, t.nombre, "nombre de tensions");
    EGAL(1200, t.tensions[0], "première tension");
    EGAL(-5, t.tensions[1], "seconde tension");
}

TEST(incomplete, "Une trame dont la fin manque") {
    struct trame t;
    size_t lus = 99;
    EGAL_TEXTE("TRAME_INCOMPLETE", nom_resultat(lire_trame(EXEMPLE, 14, &t, &lus)), "la trame de l'énoncé, sans son dernier octet");
    EGAL(99, lus, "*lus reste intact quand la trame n'est pas lue");
}

TEST(sans_marque, "Un premier octet qui n'est pas la marque") {
    const uint8_t octets[] = {0x00, 0xB4, 0x00, 0x0B};
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_SANS_MARQUE", nom_resultat(lire_trame(octets, 4, &t, &lus)), "octets 00 B4 00 0B");
}

TEST(abimee, "Un octet changé en route") {
    uint8_t octets[sizeof EXEMPLE];
    for (size_t i = 0; i < sizeof EXEMPLE; i++) octets[i] = EXEMPLE[i];
    octets[10] = 0x05;
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_ABIMEE", nom_resultat(lire_trame(octets, sizeof octets, &t, &lus)), "la trame de l'énoncé, avec 05 au lieu de 04 à l'indice 10");
}

TEST(flux_de_deux, "Deux trames à la suite") {
    uint8_t octets[2 * sizeof EXEMPLE];
    for (size_t i = 0; i < sizeof octets; i++) octets[i] = EXEMPLE[i % sizeof EXEMPLE];
    struct trame trames[4];
    size_t lus = 0;
    EGAL(2, lire_flux(octets, sizeof octets, trames, 4, &lus), "nombre de trames lues");
    EGAL(30, lus, "octets lus en tout");
    EGAL(3, trames[1].banc, "numéro du banc de la seconde trame");
    EGAL(-5, trames[1].tensions[1], "dernière tension de la seconde trame");
}
