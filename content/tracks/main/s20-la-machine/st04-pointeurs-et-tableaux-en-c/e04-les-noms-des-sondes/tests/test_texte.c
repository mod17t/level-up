#include "epreuve.h"
#include "texte.h"

TEST(longueur_simple, "Longueur d'un nom") {
    EGAL(3, longueur("U12"), "longueur(\"U12\")");
    EGAL(8, longueur("sonde A1"), "longueur(\"sonde A1\")");
}

TEST(copier_tient, "Un nom qui tient en entier") {
    char d[8] = "???????";
    VRAI(copier(d, 8, "U12"), "copier rend true quand tout le nom tient");
    EGAL_TEXTE("U12", d, "copie de \"U12\" dans 8 cases");
}

TEST(copier_coupe, "Un nom trop long est coupé") {
    char d[4] = "???";
    FAUX(copier(d, 4, "sonde"), "copier rend false quand le nom est coupé");
    EGAL_TEXTE("son", d, "copie de \"sonde\" dans 4 cases");
}

TEST(comparer_egaux, "Deux noms identiques") {
    EGAL(0, comparer("U12", "U12"), "comparer(\"U12\", \"U12\")");
}

TEST(comparer_ordre, "Ordre de deux noms différents") {
    VRAI(comparer("A7", "B2") < 0, "\"A7\" vient avant \"B2\" : résultat négatif");
    VRAI(comparer("U2", "U12") > 0, "\"U2\" vient après \"U12\" : résultat positif");
}
