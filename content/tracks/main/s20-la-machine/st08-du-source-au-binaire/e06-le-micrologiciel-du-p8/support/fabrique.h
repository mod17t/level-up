/* Pour les tests : construit un fichier objet P8O instruction par instruction. */
#ifndef FABRIQUE_H
#define FABRIQUE_H

#include <stddef.h>
#include <stdint.h>
#include "p8o.h"

enum code { ARRET, CHARGER, LIRE, ECRIRE, COPIER, AJOUTER, SOUSTRAIRE, ET, SAUTER, SAUTER_ZERO, LIRE_PAR, ECRIRE_PAR, APPELER, REVENIR };

struct objet {
    uint8_t code[255];
    size_t taille;
    struct symbole symboles[255];
    size_t nb_symboles;
    struct relocation relocations[255];
    size_t nb_relocations;
};

/* Ajoute un octet de données. */
void objet_donnee(struct objet *o, uint8_t octet);
/* Ajoute une instruction dont n est déjà connu. */
void objet_instr(struct objet *o, enum code code, int a, int b, uint8_t n);
/* Ajoute une instruction dont n est l'adresse d'un symbole, plus un ajout. Un symbole jamais défini est attendu. */
void objet_vers(struct objet *o, enum code code, int a, const char *nom, uint8_t ajout);
/* Définit un symbole à la position courante. */
void objet_ici(struct objet *o, const char *nom, enum genre genre);
/* Numéro du symbole de ce nom ; il est créé, attendu, s'il n'existe pas. */
size_t objet_symbole(struct objet *o, const char *nom);
/* Le fichier, dans un bloc malloc de la taille exacte, à rendre avec free. */
uint8_t *objet_finir(const struct objet *o, size_t *taille);

#endif
