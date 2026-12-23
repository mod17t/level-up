#include <string.h>
#include "p8o.h"

#define TAILLE_ENTETE 7

struct symbole module_symbole(const struct module *m, size_t i) {
    struct symbole s = {"", 0, 0};
    /* À compléter : lire l'entrée numéro i de la table des symboles. */
    (void)m;
    (void)i;
    return s;
}

struct relocation module_relocation(const struct module *m, size_t i) {
    struct relocation r = {0, 0};
    /* À compléter : lire l'entrée numéro i de la table des relocations. */
    (void)m;
    (void)i;
    return r;
}

enum lecture module_ouvrir(struct module *m, const uint8_t *octets, size_t taille) {
    if (taille < TAILLE_ENTETE) return LECTURE_TAILLE;
    if (memcmp(octets, "P8O1", 4) != 0) return LECTURE_SIGNATURE;

    m->taille_code = octets[4];
    m->code = octets + TAILLE_ENTETE;
    /* À compléter : les autres champs, puis les vérifications de l'énoncé, dans l'ordre. */
    m->nb_symboles = 0;
    m->nb_relocations = 0;
    m->symboles = NULL;
    m->relocations = NULL;
    return LECTURE_OK;
}
