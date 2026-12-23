#ifndef CACHE_LRU_H
#define CACHE_LRU_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/* Le contenu de cette structure est défini dans cache_lru.c : les autres fichiers n'en voient que l'adresse. */
struct cache;

struct statistiques {
    size_t touches;
    size_t defauts;
    size_t evictions;
};

struct cache *cache_creer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne);
void cache_detruire(struct cache *c);

bool cache_acceder(struct cache *c, uint64_t adresse);
bool cache_contient(const struct cache *c, uint64_t adresse);
struct statistiques cache_statistiques(const struct cache *c);

#endif
