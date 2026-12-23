/* Pour les tests : range des modules, les donne à lier, puis rend tout. */
#ifndef BANC_H
#define BANC_H

#include <stddef.h>
#include "fabrique.h"
#include "lieur.h"

#define MODULES_MAX 140

struct banc {
    struct fichier *fichiers;
    size_t nb;
    struct programme p;
    struct erreur e;
};

/* Ajoute un module, et remet o à zéro pour le suivant. */
void banc_module(struct banc *b, struct objet *o);
/* Appelle lier avec un programme et une erreur remplis d'octets quelconques. */
enum lien banc_lier(struct banc *b);
/* Rend tout, y compris le programme. */
void banc_finir(struct banc *b);

/* Les quatre modules du micrologiciel de l'énoncé. */
void banc_micrologiciel(struct banc *b);

#endif
