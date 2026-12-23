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
    uint64_t bloc = adresse / c->taille_ligne;
    struct morceaux m;
    m.decalage = adresse % c->taille_ligne;
    m.ensemble = bloc % c->nb_ensembles;
    m.etiquette = bloc / c->nb_ensembles;
    return m;
}

bool acceder(struct cache *c, uint64_t adresse) {
    struct morceaux m = decouper(c, adresse);
    struct ligne *ligne = &c->lignes[m.ensemble];
    if (ligne->valide && ligne->etiquette == m.etiquette) {
        c->touches++;
        return true;
    }
    c->defauts++;
    ligne->valide = true;
    ligne->etiquette = m.etiquette;
    return false;
}

size_t lire_zone(struct cache *c, uint64_t adresse, size_t taille) {
    if (taille == 0) {
        return 0;
    }
    uint64_t premier = adresse / c->taille_ligne;
    uint64_t dernier = (adresse + (taille - 1)) / c->taille_ligne;
    size_t defauts = 0;
    for (uint64_t bloc = premier; bloc <= dernier; bloc++) {
        if (!acceder(c, bloc * c->taille_ligne)) {
            defauts++;
        }
    }
    return defauts;
}
