#include <stdlib.h>
#include <string.h>
#include "banc.h"

void banc_module(struct banc *b, struct objet *o) {
    if (b->nb >= MODULES_MAX) abort();
    struct fichier *agrandi = realloc(b->fichiers, (b->nb + 1) * sizeof *agrandi);
    if (!agrandi) abort();
    b->fichiers = agrandi;
    size_t taille;
    const uint8_t *octets = objet_finir(o, &taille);
    b->fichiers[b->nb].octets = octets;
    b->fichiers[b->nb].taille = taille;
    b->nb++;
    memset(o, 0, sizeof *o);
}

enum lien banc_lier(struct banc *b) {
    memset(&b->p, 0xEE, sizeof b->p);
    memset(&b->e, 0xEE, sizeof b->e);
    return lier(b->fichiers, b->nb, &b->p, &b->e);
}

void banc_finir(struct banc *b) {
    programme_liberer(&b->p);
    for (size_t i = 0; i < b->nb; i++) free((void *)(uintptr_t)b->fichiers[i].octets);
    free(b->fichiers);
}

void banc_micrologiciel(struct banc *b) {
    struct objet o = {0};
    /* principal : passe chaque mesure à « traiter ». */
    objet_vers(&o, LIRE, 1, "compte", 0);
    objet_vers(&o, CHARGER, 2, "mesures", 0);
    objet_ici(&o, "boucle", SYMBOLE_LOCAL);
    objet_instr(&o, LIRE_PAR, 0, 2, 0);
    objet_vers(&o, APPELER, 0, "traiter", 0);
    objet_instr(&o, CHARGER, 0, 0, 1);
    objet_instr(&o, AJOUTER, 2, 0, 0);
    objet_instr(&o, SOUSTRAIRE, 1, 0, 0);
    objet_vers(&o, SAUTER_ZERO, 0, "fin", 0);
    objet_vers(&o, SAUTER, 0, "boucle", 0);
    objet_ici(&o, "fin", SYMBOLE_LOCAL);
    objet_vers(&o, LIRE, 0, "total", 0);
    objet_instr(&o, ARRET, 0, 0, 0);
    banc_module(b, &o);
    /* traiter : total ← total + doubler(r0), en gardant r1 et l'adresse de retour. */
    objet_ici(&o, "traiter", SYMBOLE_EXPORTE);
    objet_vers(&o, ECRIRE, 3, "garde", 0);
    objet_vers(&o, ECRIRE, 1, "garde", 1);
    objet_vers(&o, APPELER, 0, "doubler", 0);
    objet_vers(&o, LIRE, 1, "total", 0);
    objet_instr(&o, AJOUTER, 1, 0, 0);
    objet_vers(&o, ECRIRE, 1, "total", 0);
    objet_vers(&o, LIRE, 1, "garde", 1);
    objet_vers(&o, LIRE, 3, "garde", 0);
    objet_instr(&o, REVENIR, 0, 0, 0);
    objet_ici(&o, "total", SYMBOLE_EXPORTE);
    objet_donnee(&o, 0);
    objet_ici(&o, "garde", SYMBOLE_LOCAL);
    objet_donnee(&o, 0);
    objet_donnee(&o, 0);
    banc_module(b, &o);
    /* doubler */
    objet_ici(&o, "doubler", SYMBOLE_EXPORTE);
    objet_instr(&o, AJOUTER, 0, 0, 0);
    objet_instr(&o, REVENIR, 0, 0, 0);
    banc_module(b, &o);
    /* données */
    objet_ici(&o, "compte", SYMBOLE_EXPORTE);
    objet_donnee(&o, 3);
    objet_ici(&o, "mesures", SYMBOLE_EXPORTE);
    objet_donnee(&o, 5);
    objet_donnee(&o, 7);
    objet_donnee(&o, 9);
    banc_module(b, &o);
}
