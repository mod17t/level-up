#include <string.h>
#include "banc.h"
#include "epreuve.h"
#include "p8.h"

/* Le premier exemple de l'énoncé : « principal » appelle « doubler », rangé dans un second module. */
static void deux_modules(struct banc *b) {
    struct objet o = {0};
    objet_vers(&o, LIRE, 0, "mesure", 0);
    objet_vers(&o, APPELER, 0, "doubler", 0);
    objet_instr(&o, ARRET, 0, 0, 0);
    objet_ici(&o, "mesure", SYMBOLE_LOCAL);
    objet_donnee(&o, 21);
    banc_module(b, &o);
    objet_ici(&o, "doubler", SYMBOLE_EXPORTE);
    objet_instr(&o, AJOUTER, 0, 0, 0);
    objet_instr(&o, REVENIR, 0, 0, 0);
    banc_module(b, &o);
}

TEST(image_deux_modules, "Deux modules : l'image de l'énoncé") {
    struct banc b = {0};
    deux_modules(&b);
    static const uint8_t attendu[12] = {0x20, 6, 0xC0, 8, 0, 0, 21, 0, 0x50, 0, 0xD0, 0};
    EGAL(LIEN_OK, banc_lier(&b), "ce que rend lier");
    EGAL(12u, b.p.taille, "taille de l'image");
    EGAL_TABLEAU(attendu, b.p.image, 12, "les 12 premiers octets de l'image");
    banc_finir(&b);
}

TEST(carte_deux_modules, "Deux modules : la carte des symboles") {
    struct banc b = {0};
    deux_modules(&b);
    EGAL(LIEN_OK, banc_lier(&b), "ce que rend lier");
    EGAL(1u, b.p.nb_carte, "nombre de symboles dans la carte");
    EGAL_TEXTE("doubler", b.p.carte[0].nom, "nom du premier symbole de la carte");
    EGAL(8, b.p.carte[0].adresse, "adresse de « doubler »");
    banc_finir(&b);
}

TEST(micrologiciel, "Le micrologiciel de quatre modules tourne sur le P8") {
    struct banc b = {0};
    banc_micrologiciel(&b);
    EGAL(LIEN_OK, banc_lier(&b), "ce que rend lier");
    struct p8 p;
    p8_charger(&p, b.p.image, TAILLE_IMAGE);
    EGAL(P8_ARRET, p8_executer(&p, 1000), "la façon dont le P8 s'arrête");
    EGAL(42, p.r[0], "r0 à la fin : deux fois la somme de 5, 7 et 9");
    banc_finir(&b);
}

TEST(erreur_absent, "Un symbole absent est nommé") {
    struct banc b = {0};
    deux_modules(&b);
    size_t nb = b.nb;
    b.nb = 1;
    enum lien lien = banc_lier(&b);
    b.nb = nb;
    EGAL(LIEN_SYMBOLE_ABSENT, lien, "« principal » lié tout seul");
    EGAL(0u, b.e.module, "le module qui attend le symbole");
    EGAL_TEXTE("doubler", b.e.nom, "le nom du symbole absent");
    banc_finir(&b);
}

TEST(erreur_double, "Un symbole exporté deux fois est nommé") {
    struct banc b = {0};
    deux_modules(&b);
    struct objet o = {0};
    objet_ici(&o, "doubler", SYMBOLE_EXPORTE);
    objet_instr(&o, REVENIR, 0, 0, 0);
    banc_module(&b, &o);
    EGAL(LIEN_DEJA_DEFINI, banc_lier(&b), "deux modules exportent « doubler »");
    EGAL(2u, b.e.module, "le module de la seconde définition");
    EGAL_TEXTE("doubler", b.e.nom, "le nom défini deux fois");
    banc_finir(&b);
}
