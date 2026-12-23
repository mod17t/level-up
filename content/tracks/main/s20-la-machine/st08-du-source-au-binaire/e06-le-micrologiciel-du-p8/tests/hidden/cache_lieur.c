#include <stdlib.h>
#include <string.h>
#include "banc.h"
#include "epreuve.h"
#include "p8.h"
#include "tests/surveillance.h"

/* Un module de n octets, sans symbole. */
static void rempli(struct banc *b, size_t n, uint8_t octet) {
    struct objet o = {0};
    for (size_t i = 0; i < n; i++) objet_donnee(&o, octet);
    banc_module(b, &o);
}

/* Un module qui exporte un nom à sa première adresse, puis contient n octets. */
static void exporteur(struct banc *b, const char *nom, size_t n) {
    struct objet o = {0};
    objet_ici(&o, nom, SYMBOLE_EXPORTE);
    for (size_t i = 0; i < n; i++) objet_donnee(&o, 0);
    banc_module(b, &o);
}

/* Un module qui appelle un symbole défini ailleurs. */
static void demandeur(struct banc *b, const char *nom) {
    struct objet o = {0};
    objet_vers(&o, APPELER, 0, nom, 0);
    banc_module(b, &o);
}

TEST(image_micrologiciel, "Le micrologiciel, octet par octet") {
    struct banc b = {0};
    banc_micrologiciel(&b);
    EGAL(LIEN_OK, banc_lier(&b), "Des modules corrects se lient");
    EGAL(52u, b.p.taille, "La taille compte les octets laissés entre deux modules");
    EGAL(5u, b.p.nb_carte, "La carte contient tous les symboles exportés, et eux seuls");
    static const char *const noms[] = {"traiter", "total", "doubler", "compte", "mesures"};
    for (size_t i = 0; i < 5; i++) EGAL_TEXTE(noms[i], b.p.carte[i].nom, "La carte suit l'ordre des modules, puis celui des tables");
    banc_finir(&b);
}

TEST(reste_nul, "Les octets que rien n'occupe sont nuls") {
    struct banc b = {0};
    rempli(&b, 3, 0xAB);
    rempli(&b, 2, 0xCD);
    uint8_t attendu[TAILLE_IMAGE] = {0xAB, 0xAB, 0xAB, 0, 0xCD, 0xCD};
    EGAL(LIEN_OK, banc_lier(&b), "Des modules sans symbole se lient");
    EGAL_TABLEAU(attendu, b.p.image, TAILLE_IMAGE, "Un module commence à une adresse paire, et le reste de l'image est à zéro");
    EGAL(6u, b.p.taille, "La taille s'arrête à la fin du dernier module");
    EGAL(0u, b.p.nb_carte, "Sans symbole exporté, la carte est vide");
    banc_finir(&b);
}

TEST(taille_impaire, "Un dernier module de taille impaire") {
    struct banc b = {0};
    rempli(&b, 2, 1);
    rempli(&b, 3, 2);
    EGAL(LIEN_OK, banc_lier(&b), "Des modules sans symbole se lient");
    EGAL(5u, b.p.taille, "Aucun octet n'est ajouté après le dernier module");
    banc_finir(&b);
}

TEST(module_vide, "Un module sans code au milieu des autres") {
    struct banc b = {0};
    rempli(&b, 5, 0xAB);
    exporteur(&b, "repere", 0);
    rempli(&b, 1, 0xCD);
    EGAL(LIEN_OK, banc_lier(&b), "Un module sans code est un module comme un autre");
    EGAL(6, b.p.carte[0].adresse, "Un module sans code a une adresse de départ, paire comme les autres");
    EGAL(7u, b.p.taille, "Un module sans code n'occupe aucun octet");
    banc_finir(&b);
}

TEST(memoire_pleine, "Une image de 256 octets exactement") {
    struct banc b = {0};
    rempli(&b, 129, 1);
    rempli(&b, 126, 2);
    EGAL(LIEN_OK, banc_lier(&b), "Une image qui remplit toute la mémoire est acceptée");
    EGAL(256u, b.p.taille, "Une image pleine occupe toute la mémoire");
    EGAL(2, b.p.image[255], "Le dernier octet de la mémoire est utilisé");
    banc_finir(&b);
}

TEST(trop_grand, "Une image trop grande") {
    struct banc b = {0};
    rempli(&b, 129, 1);
    rempli(&b, 127, 2);
    rempli(&b, 200, 3);
    EGAL(LIEN_TROP_GRAND, banc_lier(&b), "L'octet laissé pour l'adresse paire compte dans la place");
    EGAL(1u, b.e.module, "L'erreur désigne le premier module qui ne tient pas");
    EGAL_TEXTE("", b.e.nom, "Une erreur de place ne concerne aucun symbole");
    banc_finir(&b);
}

TEST(fichier_invalide, "Un fichier objet illisible") {
    struct banc b = {0};
    rempli(&b, 4, 1);
    rempli(&b, 4, 1);
    rempli(&b, 4, 1);
    b.fichiers[1].taille -= 1;
    EGAL(LIEN_FICHIER_INVALIDE, banc_lier(&b), "Un fichier coupé est refusé");
    EGAL(1u, b.e.module, "L'erreur désigne le fichier illisible");
    EGAL_TEXTE("", b.e.nom, "Un fichier illisible ne concerne aucun symbole");
    banc_finir(&b);
}

TEST(locaux_de_meme_nom, "Deux symboles locaux du même nom") {
    struct banc b = {0};
    struct objet o = {0};
    for (int i = 0; i < 2; i++) {
        objet_vers(&o, SAUTER, 0, "boucle", 0);
        objet_ici(&o, "boucle", SYMBOLE_LOCAL);
        objet_instr(&o, ARRET, 0, 0, 0);
        banc_module(&b, &o);
    }
    exporteur(&b, "boucle", 2);
    EGAL(LIEN_OK, banc_lier(&b), "Un nom local peut servir dans plusieurs modules, et être exporté par un autre");
    EGAL(2, b.p.image[1], "Un symbole local est cherché dans son propre module");
    EGAL(6, b.p.image[5], "Le second module utilise son propre symbole local");
    EGAL(1u, b.p.nb_carte, "Un symbole local n'entre pas dans la carte");
    EGAL(8, b.p.carte[0].adresse, "Le symbole exporté garde son adresse à lui");
    banc_finir(&b);
}

TEST(local_invisible, "Un symbole local n'est pas vu des autres modules") {
    struct banc b = {0};
    struct objet o = {0};
    objet_ici(&o, "secret", SYMBOLE_LOCAL);
    objet_instr(&o, REVENIR, 0, 0, 0);
    banc_module(&b, &o);
    demandeur(&b, "secret");
    EGAL(LIEN_SYMBOLE_ABSENT, banc_lier(&b), "Un symbole local ne répond pas à la demande d'un autre module");
    EGAL(1u, b.e.module, "L'erreur désigne le module qui attend le symbole");
    EGAL_TEXTE("secret", b.e.nom, "L'erreur donne le nom du symbole attendu");
    banc_finir(&b);
}

TEST(avant_et_apres, "Un symbole défini avant ou après son usage") {
    struct banc b = {0};
    exporteur(&b, "avant", 2);
    struct objet o = {0};
    objet_vers(&o, APPELER, 0, "avant", 0);
    objet_vers(&o, APPELER, 0, "apres", 0);
    banc_module(&b, &o);
    exporteur(&b, "apres", 2);
    EGAL(LIEN_OK, banc_lier(&b), "L'ordre des modules ne change pas ce qui est visible");
    EGAL(0, b.p.image[3], "Un symbole défini dans un module précédent est trouvé");
    EGAL(6, b.p.image[5], "Un symbole défini dans un module suivant est trouvé");
    banc_finir(&b);
}

TEST(ajouts, "L'octet en place s'ajoute à l'adresse, modulo 256") {
    struct banc b = {0};
    struct objet o = {0};
    objet_vers(&o, LIRE, 0, "table", 3);
    objet_vers(&o, LIRE, 1, "ici", 255);
    objet_ici(&o, "ici", SYMBOLE_EXPORTE);
    objet_instr(&o, ARRET, 0, 0, 0);
    banc_module(&b, &o);
    exporteur(&b, "table", 5);
    EGAL(LIEN_OK, banc_lier(&b), "Un ajout n'est jamais une erreur");
    EGAL(9, b.p.image[1], "Pour un symbole attendu, l'ajout compte");
    EGAL(3, b.p.image[3], "Pour un symbole exporté par le module lui-même, l'ajout compte aussi, modulo 256");
    banc_finir(&b);
}

TEST(symbole_en_fin_de_memoire, "Un symbole qui nomme la fin d'une image pleine") {
    struct banc b = {0};
    struct objet o = {0};
    for (int i = 0; i < 254; i++) objet_donnee(&o, 0);
    banc_module(&b, &o);
    objet_donnee(&o, 0);
    objet_donnee(&o, 0);
    objet_ici(&o, "bout", SYMBOLE_EXPORTE);
    banc_module(&b, &o);
    EGAL(LIEN_OK, banc_lier(&b), "Un symbole peut nommer la fin du code");
    EGAL(0, b.p.carte[0].adresse, "Une adresse finale est gardée modulo 256");
    banc_finir(&b);
}

TEST(attendu_inutilise, "Un symbole attendu que rien n'utilise") {
    struct banc b = {0};
    struct objet o = {0};
    objet_symbole(&o, "jamais");
    objet_instr(&o, ARRET, 0, 0, 0);
    banc_module(&b, &o);
    EGAL(LIEN_OK, banc_lier(&b), "Sans relocation vers lui, un symbole absent n'est pas une erreur");
    banc_finir(&b);
}

TEST(double_dans_un_module, "Le même nom exporté deux fois par un seul module") {
    struct banc b = {0};
    rempli(&b, 2, 0);
    struct objet o = {0};
    objet_ici(&o, "etalon", SYMBOLE_EXPORTE);
    objet_ici(&o, "etalom", SYMBOLE_EXPORTE);
    objet_instr(&o, ARRET, 0, 0, 0);
    o.symboles[1].nom[5] = 'n';
    banc_module(&b, &o);
    EGAL(LIEN_DEJA_DEFINI, banc_lier(&b), "Deux exports du même nom sont une erreur, même dans un seul module");
    EGAL(1u, b.e.module, "L'erreur désigne le module de la seconde définition");
    EGAL_TEXTE("etalon", b.e.nom, "L'erreur donne le nom défini deux fois");
    banc_finir(&b);
}

TEST(premiere_erreur, "La première erreur est la seule signalée") {
    struct banc b = {0};
    demandeur(&b, "absent1");
    demandeur(&b, "absent2");
    EGAL(LIEN_SYMBOLE_ABSENT, banc_lier(&b), "Un symbole absent est une erreur");
    EGAL(0u, b.e.module, "Les relocations sont traitées module après module");
    EGAL_TEXTE("absent1", b.e.nom, "La première relocation sans réponse arrête tout");
    exporteur(&b, "copie", 2);
    exporteur(&b, "copie", 2);
    EGAL(LIEN_DEJA_DEFINI, banc_lier(&b), "Les définitions sont vérifiées avant les relocations");
    EGAL(3u, b.e.module, "L'erreur désigne le module de la seconde définition");
    rempli(&b, 250, 0);
    EGAL(LIEN_TROP_GRAND, banc_lier(&b), "La place est vérifiée avant les définitions");
    EGAL(4u, b.e.module, "L'erreur désigne le module qui ne tient pas");
    rempli(&b, 1, 0);
    b.fichiers[5].taille = 3;
    EGAL(LIEN_FICHIER_INVALIDE, banc_lier(&b), "Tous les fichiers sont ouverts avant que l'on place le premier");
    EGAL(5u, b.e.module, "L'erreur désigne le fichier illisible");
    banc_finir(&b);
}

TEST(apres_un_echec, "Après un échec, il n'y a rien à rendre") {
    struct banc b = {0};
    exporteur(&b, "alarme", 2);
    demandeur(&b, "sirene");
    EGAL(LIEN_SYMBOLE_ABSENT, banc_lier(&b), "Un symbole absent est une erreur");
    VRAI(b.p.carte == NULL, "Après un échec, la carte vaut NULL");
    EGAL(0u, b.p.nb_carte, "Après un échec, la carte ne contient aucun symbole");
    programme_liberer(&b.p);
    banc_finir(&b);
}

TEST(liberer_deux_fois, "Libérer un programme deux fois") {
    struct banc b = {0};
    exporteur(&b, "alarme", 2);
    EGAL(LIEN_OK, banc_lier(&b), "Un module seul se lie");
    programme_liberer(&b.p);
    VRAI(b.p.carte == NULL, "Un programme libéré n'a plus de carte");
    EGAL(0u, b.p.nb_carte, "Un programme libéré n'a plus de symbole");
    programme_liberer(&b.p);
    banc_finir(&b);
}

TEST(beaucoup_de_symboles, "Beaucoup de modules et de symboles") {
    struct banc b = {0};
    struct objet o = {0};
    char nom[] = "m000";
    for (int i = 0; i < 128; i++) {
        nom[1] = (char)('0' + i / 100);
        nom[2] = (char)('0' + i / 10 % 10);
        nom[3] = (char)('0' + i % 10);
        nom[0] = 'm';
        objet_ici(&o, nom, SYMBOLE_EXPORTE);
        nom[0] = 'n';
        objet_ici(&o, nom, SYMBOLE_EXPORTE);
        objet_vers(&o, SAUTER, 0, i % 2 ? "m000" : "n127", 0);
        banc_module(&b, &o);
    }
    EGAL(LIEN_OK, banc_lier(&b), "Le nombre de modules et de symboles n'est limité que par la mémoire");
    EGAL(256u, b.p.taille, "Chaque module est posé juste après le précédent");
    EGAL(256u, b.p.nb_carte, "Tous les symboles exportés sont dans la carte");
    EGAL_TEXTE("n127", b.p.carte[255].nom, "Le dernier symbole de la carte est celui du dernier module");
    EGAL(254, b.p.image[1], "Le premier module peut viser le dernier");
    EGAL(0, b.p.image[255], "Le dernier module peut viser le premier");
    banc_finir(&b);
}

TEST(memoire_refusee, "Une demande de mémoire refusée") {
    struct banc b = {0};
    struct objet o = {0};
    char nom[] = "sonde-a";
    for (int i = 0; i < 20; i++) {
        nom[6] = (char)('a' + i);
        objet_ici(&o, nom, SYMBOLE_EXPORTE);
    }
    objet_instr(&o, ARRET, 0, 0, 0);
    banc_module(&b, &o);
    demandeur(&b, "sonde-t");
    for (long n = 1; n <= 40; n++) {
        panne_a_la_demande(n);
        enum lien lien = banc_lier(&b);
        panne_a_la_demande(0);
        if (n == 1) EGAL(LIEN_MEMOIRE, lien, "Une demande de mémoire refusée donne LIEN_MEMOIRE");
        VRAI(lien == LIEN_OK || lien == LIEN_MEMOIRE, "Une demande refusée ne se confond pas avec une autre erreur");
        if (lien == LIEN_OK) EGAL(20u, b.p.nb_carte, "Quand la mémoire suffit, la carte est complète");
        else VRAI(b.p.carte == NULL && b.p.nb_carte == 0, "Après un refus de mémoire, il n'y a pas de carte");
        programme_liberer(&b.p);
    }
    EGAL(LIEN_OK, banc_lier(&b), "Quand la mémoire revient, les mêmes modules se lient");
    banc_finir(&b);
}

TEST(fichiers_intacts, "Les fichiers objets ne sont pas modifiés") {
    struct banc b = {0};
    banc_micrologiciel(&b);
    EGAL(LIEN_OK, banc_lier(&b), "Des modules corrects se lient");
    uint8_t premiere[TAILLE_IMAGE];
    memcpy(premiere, b.p.image, TAILLE_IMAGE);
    programme_liberer(&b.p);
    EGAL(LIEN_OK, banc_lier(&b), "Les mêmes fichiers peuvent être liés deux fois");
    EGAL_TABLEAU(premiere, b.p.image, TAILLE_IMAGE, "Lier deux fois les mêmes fichiers donne la même image");
    struct p8 p;
    p8_charger(&p, b.p.image, TAILLE_IMAGE);
    EGAL(P8_ARRET, p8_executer(&p, 1000), "Le micrologiciel va jusqu'à son instruction ARRET");
    banc_finir(&b);
}
