#include <stdlib.h>
#include <string.h>
#include "epreuve.h"
#include "fabrique.h"
#include "p8.h"
#include "pose.h"

/* Le module de l'énoncé : ajouter la réserve à r0, puis appeler « envoyer ». */
static uint8_t *exemple(struct module *m) {
    struct objet o = {0};
    objet_ici(&o, "ajouter", SYMBOLE_EXPORTE);
    objet_vers(&o, LIRE, 1, "reserve", 0);
    objet_instr(&o, AJOUTER, 0, 1, 0);
    objet_vers(&o, APPELER, 0, "envoyer", 0);
    objet_instr(&o, ARRET, 0, 0, 0);
    objet_ici(&o, "reserve", SYMBOLE_LOCAL);
    objet_donnee(&o, 21);
    size_t taille;
    uint8_t *octets = objet_finir(&o, &taille);
    EGAL(LECTURE_OK, module_ouvrir(m, octets, taille), "ouverture du module d'essai");
    return octets;
}

TEST(exports_exemple, "L'adresse finale du symbole exporté") {
    struct module m;
    uint8_t *octets = exemple(&m);
    struct adresse sorties[3];
    EGAL(1u, relever_exports(&m, 40, sorties), "nombre de symboles exportés");
    EGAL_TEXTE("ajouter", sorties[0].nom, "le nom relevé");
    EGAL(40, sorties[0].adresse, "l'adresse de « ajouter », module posé à 40");
    free(octets);
}

TEST(pose_exemple, "Le module de l'énoncé, posé à l'adresse 40") {
    struct module m;
    uint8_t *octets = exemple(&m);
    static const struct adresse connus[] = {{"mesurer", 10}, {"envoyer", 100}};
    static const uint8_t attendu[9] = {0x24, 48, 0x51, 0, 0xC0, 100, 0, 0, 21};
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_OK, poser_module(&m, 40, connus, 2, image), "ce que rend poser_module");
    EGAL_TABLEAU(attendu, image + 40, 9, "l'image, à partir de l'adresse 40");
    free(octets);
}

TEST(execution, "Le module posé tourne sur le P8") {
    struct objet o = {0};
    objet_vers(&o, LIRE, 0, "valeurs", 0);
    objet_vers(&o, LIRE, 1, "valeurs", 1);
    objet_instr(&o, AJOUTER, 0, 1, 0);
    objet_instr(&o, ARRET, 0, 0, 0);
    objet_ici(&o, "valeurs", SYMBOLE_LOCAL);
    objet_donnee(&o, 30);
    objet_donnee(&o, 12);
    size_t taille;
    uint8_t *octets = objet_finir(&o, &taille);
    struct module m;
    module_ouvrir(&m, octets, taille);
    uint8_t image[TAILLE_IMAGE] = {0x80, 20};
    EGAL(POSE_OK, poser_module(&m, 20, NULL, 0, image), "ce que rend poser_module");
    struct p8 p;
    p8_charger(&p, image, TAILLE_IMAGE);
    EGAL(P8_ARRET, p8_executer(&p, 100), "la façon dont le P8 s'arrête");
    EGAL(42, p.r[0], "r0 à la fin du programme");
    free(octets);
}

TEST(symbole_absent, "Un symbole attendu que personne ne fournit") {
    struct module m;
    uint8_t *octets = exemple(&m);
    static const struct adresse connus[] = {{"mesurer", 10}};
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_SYMBOLE_ABSENT, poser_module(&m, 40, connus, 1, image), "ce que rend poser_module");
    free(octets);
}
