#include "serie.h"

#include <stdlib.h>

#define PREMIERE_CAPACITE 4

void serie_creer(struct serie *s) {
    s->cases = NULL;
    s->taille = 0;
    s->capacite = 0;
}

bool serie_reserver(struct serie *s, size_t capacite) {
    if (capacite <= s->capacite) return true;
    if (capacite > SIZE_MAX / sizeof *s->cases) return false;
    int32_t *bloc = realloc(s->cases, capacite * sizeof *bloc);
    if (bloc == NULL) return false;
    s->cases = bloc;
    s->capacite = capacite;
    return true;
}

bool serie_ajouter(struct serie *s, int32_t mesure) {
    if (s->taille == s->capacite) {
        size_t voulue = s->capacite == 0 ? PREMIERE_CAPACITE : 2 * s->capacite;
        if (!serie_reserver(s, voulue)) return false;
    }
    s->cases[s->taille] = mesure;
    s->taille++;
    return true;
}

bool serie_retirer(struct serie *s, int32_t *mesure) {
    if (s->taille == 0) return false;
    s->taille--;
    *mesure = s->cases[s->taille];
    return true;
}

void serie_detruire(struct serie *s) {
    free(s->cases);
    serie_creer(s);
}
