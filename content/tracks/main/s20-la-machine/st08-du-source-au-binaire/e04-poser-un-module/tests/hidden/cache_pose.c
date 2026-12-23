#include <stdlib.h>
#include <string.h>
#include "epreuve.h"
#include "fabrique.h"
#include "pose.h"

static uint8_t *ouvrir(struct objet *o, struct module *m) {
    size_t taille;
    uint8_t *octets = objet_finir(o, &taille);
    EGAL(LECTURE_OK, module_ouvrir(m, octets, taille), "Ouverture du module d'essai");
    return octets;
}

/* n octets de code, sans symbole. */
static uint8_t *rempli(struct module *m, size_t n) {
    struct objet o = {0};
    for (size_t i = 0; i < n; i++) objet_donnee(&o, 0xAB);
    return ouvrir(&o, m);
}

TEST(exports_choisis, "Seuls les symboles exportés sont relevés, dans l'ordre") {
    struct objet o = {0};
    objet_vers(&o, APPELER, 0, "dehors", 0);
    objet_ici(&o, "interne", SYMBOLE_LOCAL);
    objet_ici(&o, "mesurer2", SYMBOLE_EXPORTE);
    objet_instr(&o, REVENIR, 0, 0, 0);
    objet_ici(&o, "alarme", SYMBOLE_EXPORTE);
    objet_instr(&o, REVENIR, 0, 0, 0);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    struct adresse *sorties = malloc(2 * sizeof *sorties);
    EGAL(2u, relever_exports(&m, 200, sorties), "Les symboles locaux et attendus ne sont pas exportés");
    EGAL_TEXTE("mesurer2", sorties[0].nom, "Les exports suivent l'ordre de la table, nom complet compris");
    EGAL(202, sorties[0].adresse, "Une adresse finale est la base plus la valeur du symbole");
    EGAL_TEXTE("alarme", sorties[1].nom, "Le second export suit le premier, sans trou");
    EGAL(204, sorties[1].adresse, "Chaque export a sa propre adresse");
    free(sorties);
    free(octets);
}

TEST(exports_aucun, "Un module qui n'exporte rien") {
    struct module m;
    uint8_t *octets = rempli(&m, 4);
    EGAL(0u, relever_exports(&m, 0, NULL), "Sans symbole exporté, rien n'est relevé ni écrit");
    free(octets);
}

TEST(place_limite, "Un module qui finit exactement au bout de la mémoire") {
    struct module m;
    uint8_t *octets = rempli(&m, 6);
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_OK, poser_module(&m, 250, NULL, 0, image), "Le dernier octet de la mémoire est utilisable");
    EGAL_HEXA(0xAB, image[255], "Le code va jusqu'au dernier octet de la mémoire");
    EGAL(POSE_TROP_GRAND, poser_module(&m, 251, NULL, 0, image), "Un module qui dépasse la mémoire est refusé");
    EGAL(POSE_TROP_GRAND, poser_module(&m, 300, NULL, 0, image), "Une base en dehors de la mémoire est refusée");
    free(octets);
}

TEST(reste_intact, "Rien ne change autour du module") {
    struct module m;
    uint8_t *octets = rempli(&m, 3);
    uint8_t image[TAILLE_IMAGE], attendu[TAILLE_IMAGE];
    memset(image, 0x77, sizeof image);
    memset(attendu, 0x77, sizeof attendu);
    memset(attendu + 100, 0xAB, 3);
    EGAL(POSE_OK, poser_module(&m, 100, NULL, 0, image), "Un module sans relocation se pose tel quel");
    EGAL_TABLEAU(attendu, image, TAILLE_IMAGE, "Le reste de l'image garde ses octets");
    free(octets);
}

TEST(ajout, "L'octet déjà en place s'ajoute à l'adresse") {
    struct objet o = {0};
    objet_vers(&o, LIRE, 0, "table", 3);
    objet_vers(&o, LIRE, 1, "dehors", 2);
    objet_ici(&o, "table", SYMBOLE_LOCAL);
    for (int i = 0; i < 5; i++) objet_donnee(&o, 9);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    static const struct adresse connus[] = {{"dehors", 90}};
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_OK, poser_module(&m, 10, connus, 1, image), "Un module correct se pose");
    EGAL(17, image[11], "Pour un symbole du module, l'ajout compte aussi");
    EGAL(92, image[13], "Pour un symbole attendu, l'ajout compte aussi");
    free(octets);
}

TEST(ajout_reboucle, "Une adresse et un ajout qui dépassent 255") {
    struct objet o = {0};
    objet_vers(&o, LIRE, 0, "dehors", 250);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    static const struct adresse connus[] = {{"dehors", 20}};
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_OK, poser_module(&m, 0, connus, 1, image), "Un ajout très grand n'est pas une erreur");
    EGAL(14, image[1], "Le résultat est gardé modulo 256");
    free(octets);
}

TEST(meme_nom, "Un symbole local porte le nom d'un symbole connu") {
    struct objet o = {0};
    objet_vers(&o, SAUTER, 0, "boucle", 0);
    objet_ici(&o, "boucle", SYMBOLE_LOCAL);
    objet_instr(&o, ARRET, 0, 0, 0);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    static const struct adresse connus[] = {{"boucle", 200}};
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_OK, poser_module(&m, 60, connus, 1, image), "Un module correct se pose");
    EGAL(62, image[61], "Un symbole défini par le module est cherché dans le module, jamais ailleurs");
    free(octets);
}

TEST(attendu_inutilise, "Un symbole attendu que rien n'utilise") {
    struct objet o = {0};
    objet_symbole(&o, "jamais");
    objet_instr(&o, ARRET, 0, 0, 0);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    uint8_t image[TAILLE_IMAGE] = {0};
    EGAL(POSE_OK, poser_module(&m, 0, NULL, 0, image), "Sans relocation vers lui, un symbole absent n'est pas une erreur");
    free(octets);
}

TEST(tout_ou_rien, "Un échec ne change pas l'image") {
    struct objet o = {0};
    objet_vers(&o, SAUTER, 0, "present", 0);
    objet_vers(&o, APPELER, 0, "absent", 0);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    static const struct adresse connus[] = {{"present", 30}};
    uint8_t image[TAILLE_IMAGE], attendu[TAILLE_IMAGE];
    memset(image, 0x55, sizeof image);
    memset(attendu, 0x55, sizeof attendu);
    EGAL(POSE_SYMBOLE_ABSENT, poser_module(&m, 8, connus, 1, image), "Chaque relocation est vérifiée, pas seulement la première");
    EGAL_TABLEAU(attendu, image, TAILLE_IMAGE, "Après un échec, l'image est restée comme avant");
    EGAL(POSE_TROP_GRAND, poser_module(&m, 254, connus, 1, image), "La place est vérifiée avant les symboles");
    EGAL_TABLEAU(attendu, image, TAILLE_IMAGE, "Un module trop grand ne laisse aucun octet dans l'image");
    free(octets);
}

TEST(module_garde, "Le fichier objet n'est pas modifié") {
    struct objet o = {0};
    objet_vers(&o, SAUTER, 0, "ici", 1);
    objet_ici(&o, "ici", SYMBOLE_LOCAL);
    objet_instr(&o, ARRET, 0, 0, 0);
    struct module m;
    uint8_t *octets = ouvrir(&o, &m);
    uint8_t image[TAILLE_IMAGE] = {0};
    poser_module(&m, 100, NULL, 0, image);
    poser_module(&m, 50, NULL, 0, image);
    EGAL(103, image[101], "Une pose laisse le premier exemplaire en place");
    EGAL(53, image[51], "Le même module peut être posé deux fois : le fichier n'a pas changé");
    free(octets);
}
