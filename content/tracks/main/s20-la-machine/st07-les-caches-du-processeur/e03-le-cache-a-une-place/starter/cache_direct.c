#include "cache_direct.h"

#include <stdlib.h>

/* Fournie. Rend un cache vide, ou NULL si la mémoire manque. */
struct cache *cache_creer(size_t nb_ensembles, size_t taille_ligne) {
    struct cache *c = malloc(sizeof *c);
    if (c == NULL) {
        return NULL;
    }
    c->lignes = calloc(nb_ensembles, sizeof *c->lignes);  // calloc met tout à zéro : valide = false partout
    if (c->lignes == NULL) {
        free(c);
        return NULL;
    }
    c->nb_ensembles = nb_ensembles;
    c->taille_ligne = taille_ligne;
    c->touches = 0;
    c->defauts = 0;
    return c;
}

/* Fournie. */
void cache_detruire(struct cache *c) {
    if (c != NULL) {
        free(c->lignes);
        free(c);
    }
}

struct morceaux decouper(const struct cache *c, uint64_t adresse) {
    // À FAIRE
    (void)c;
    (void)adresse;
    struct morceaux m = {0, 0, 0};
    return m;
}

bool acceder(struct cache *c, uint64_t adresse) {
    // À FAIRE
    (void)c;
    (void)adresse;
    return false;
}

size_t lire_zone(struct cache *c, uint64_t adresse, size_t taille) {
    // À FAIRE
    (void)c;
    (void)adresse;
    (void)taille;
    return 0;
}
