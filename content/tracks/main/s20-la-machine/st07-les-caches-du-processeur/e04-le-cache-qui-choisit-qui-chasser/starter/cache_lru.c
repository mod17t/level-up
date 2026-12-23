#include "cache_lru.h"

#include <stdlib.h>

struct cache {
    // À FAIRE : tes champs
    size_t nb_ensembles;
};

struct cache *cache_creer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne) {
    // À FAIRE
    (void)nb_ensembles;
    (void)nb_voies;
    (void)taille_ligne;
    return NULL;
}

void cache_detruire(struct cache *c) {
    // À FAIRE
    (void)c;
}

bool cache_acceder(struct cache *c, uint64_t adresse) {
    // À FAIRE
    (void)c;
    (void)adresse;
    return false;
}

bool cache_contient(const struct cache *c, uint64_t adresse) {
    // À FAIRE
    (void)c;
    (void)adresse;
    return false;
}

struct statistiques cache_statistiques(const struct cache *c) {
    // À FAIRE
    (void)c;
    struct statistiques s = {0, 0, 0};
    return s;
}
