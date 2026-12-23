#include <stdlib.h>
#include <string.h>
#include "epreuve.h"
#include "fabrique.h"
#include "p8o.h"

static uint8_t *copier(const uint8_t *octets, size_t taille) {
    uint8_t *copie = malloc(taille ? taille : 1);
    memcpy(copie, octets, taille);
    return copie;
}

/* Ouvre un bloc de la taille exacte, puis le rend : toute lecture en dehors est vue. */
static enum lecture ouvrir_exact(const uint8_t *octets, size_t taille) {
    uint8_t *copie = malloc(taille);
    memcpy(copie, octets, taille);
    struct module m;
    enum lecture l = module_ouvrir(&m, copie, taille);
    free(copie);
    return l;
}

/* Un module à trois symboles et deux relocations. */
static uint8_t *exemple(size_t *taille) {
    struct objet o = {0};
    objet_vers(&o, LIRE, 0, "temperat", 1);
    objet_vers(&o, APPELER, 0, "envoyer", 0);
    objet_instr(&o, ARRET, 0, 0, 0);
    objet_ici(&o, "envoyer", SYMBOLE_EXPORTE);
    objet_instr(&o, REVENIR, 0, 0, 0);
    objet_ici(&o, "fin", SYMBOLE_LOCAL);
    return objet_finir(&o, taille);
}

TEST(nom_de_huit, "Un nom de huit caractères") {
    size_t taille;
    uint8_t *octets = exemple(&taille);
    struct module m;
    EGAL(LECTURE_OK, module_ouvrir(&m, octets, taille), "Un fichier conforme au format est accepté");
    struct symbole s = module_symbole(&m, 0);
    EGAL_TEXTE("temperat", s.nom, "Un nom de huit caractères se termine quand même par un zéro");
    EGAL(SYMBOLE_ATTENDU, s.genre, "Le genre suit les huit caractères du nom");
    free(octets);
}

TEST(tables_suivantes, "Les entrées suivantes des deux tables") {
    size_t taille;
    uint8_t *octets = exemple(&taille);
    struct module m;
    EGAL(LECTURE_OK, module_ouvrir(&m, octets, taille), "Un symbole peut nommer la fin du code");
    struct symbole s = module_symbole(&m, 2);
    EGAL_TEXTE("fin", s.nom, "Chaque symbole occupe la même place dans sa table");
    EGAL(8, s.valeur, "La valeur est le dernier octet de l'entrée");
    struct relocation r = module_relocation(&m, 1);
    EGAL(3, r.position, "Les relocations suivent la table des symboles");
    EGAL(1, r.symbole, "Le numéro de symbole suit la position");
    free(octets);
}

TEST(module_vide, "Un module sans code, sans symbole, sans relocation") {
    static const uint8_t vide[] = {'P', '8', 'O', '1', 0, 0, 0};
    EGAL(LECTURE_OK, ouvrir_exact(vide, sizeof vide), "Un en-tête seul, qui annonce des tables vides, est un module");
}

TEST(trop_court, "Moins de sept octets") {
    static const uint8_t debut[] = {'P', '8', 'O', '1', 0, 0, 0};
    for (size_t taille = 1; taille < 7; taille++)
        EGAL(LECTURE_TAILLE, ouvrir_exact(debut, taille), "Un fichier plus court que son en-tête est refusé pour sa taille");
    static const uint8_t autre[] = {'J', 'P', 'G'};
    EGAL(LECTURE_TAILLE, ouvrir_exact(autre, sizeof autre), "La taille de l'en-tête est vérifiée avant la signature");
}

TEST(signature, "La signature passe avant la taille annoncée") {
    static const uint8_t autre[] = {'P', '8', 'X', '1', 200, 0, 0};
    EGAL(LECTURE_SIGNATURE, ouvrir_exact(autre, sizeof autre), "Une signature fausse est signalée avant une taille fausse");
}

TEST(taille_exacte, "Ni un octet de moins, ni un octet de plus") {
    size_t taille;
    uint8_t *octets = exemple(&taille);
    for (size_t t = 7; t < taille; t++) EGAL(LECTURE_TAILLE, ouvrir_exact(octets, t), "Un fichier coupé est refusé, où que soit la coupure");
    uint8_t *long_ = malloc(taille + 1);
    memcpy(long_, octets, taille);
    long_[taille] = 0;
    EGAL(LECTURE_TAILLE, ouvrir_exact(long_, taille + 1), "Un fichier plus long que ce qu'il annonce est refusé");
    free(long_);
    free(octets);
}

TEST(grandes_tables, "Des tables qui dépassent 255 octets") {
    struct objet o = {0};
    char nom[] = "s00";
    for (int i = 0; i < 90; i++) {
        nom[1] = (char)('0' + i / 10);
        nom[2] = (char)('0' + i % 10);
        objet_vers(&o, SAUTER, 0, nom, 0);
    }
    size_t taille;
    uint8_t *octets = objet_finir(&o, &taille);
    struct module m;
    EGAL(LECTURE_OK, module_ouvrir(&m, octets, taille), "La taille annoncée peut dépasser ce que contient un octet");
    EGAL_TEXTE("s89", module_symbole(&m, 89).nom, "Le dernier symbole d'une grande table est lisible");
    EGAL(179, module_relocation(&m, 89).position, "La dernière relocation d'une grande table est lisible");
    free(octets);
}

/* Change un octet de l'exemple, à partir de la fin, et ouvre le résultat. */
static enum lecture avec_octet(size_t depuis_la_fin, uint8_t valeur) {
    size_t taille;
    uint8_t *octets = exemple(&taille);
    octets[taille - depuis_la_fin] = valeur;
    enum lecture l = ouvrir_exact(octets, taille);
    free(octets);
    return l;
}

TEST(symbole_invalide, "Un symbole contraire au format") {
    EGAL(LECTURE_CONTENU, avec_octet(4 + 2, 3), "Un genre inconnu est refusé");
    EGAL(LECTURE_CONTENU, avec_octet(4 + 1, 9), "Un symbole défini après la fin du code est refusé");
    EGAL(LECTURE_CONTENU, avec_octet(4 + 11, 200), "Un symbole exporté est vérifié comme un symbole local");
    EGAL(LECTURE_OK, avec_octet(4 + 21, 200), "La valeur d'un symbole attendu ne compte pas");
}

TEST(relocation_invalide, "Une relocation contraire au format") {
    EGAL(LECTURE_CONTENU, avec_octet(2, 8), "Une relocation après le dernier octet de code est refusée");
    EGAL(LECTURE_OK, avec_octet(2, 7), "Une relocation sur le dernier octet de code est acceptée");
    EGAL(LECTURE_CONTENU, avec_octet(1, 3), "Une relocation vers un symbole qui n'existe pas est refusée");
    EGAL(LECTURE_CONTENU, avec_octet(3, 77), "Toutes les relocations sont vérifiées, pas seulement la dernière");
}

TEST(fichier_intact, "Les pointeurs désignent le fichier") {
    size_t taille;
    uint8_t *octets = exemple(&taille);
    uint8_t *temoin = copier(octets, taille);
    struct module m;
    module_ouvrir(&m, octets, taille);
    VRAI(m.code == octets + 7, "Le code désigne les octets du fichier, sans copie");
    EGAL_TABLEAU(temoin, octets, taille, "Ouvrir un fichier ne le modifie pas");
    free(temoin);
    free(octets);
}
