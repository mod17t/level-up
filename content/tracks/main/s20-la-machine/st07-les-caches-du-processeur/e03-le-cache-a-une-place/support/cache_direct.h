#ifndef CACHE_DIRECT_H
#define CACHE_DIRECT_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/* Une ligne du cache : on ne garde que ce qui sert à savoir quel bloc est là, pas les octets eux-mêmes. */
struct ligne {
    bool valide;
    uint64_t etiquette;
};

struct cache {
    size_t nb_ensembles;
    size_t taille_ligne;
    struct ligne *lignes;
    size_t touches;
    size_t defauts;
};

struct morceaux {
    uint64_t etiquette;
    size_t ensemble;
    size_t decalage;
};

struct cache *cache_creer(size_t nb_ensembles, size_t taille_ligne);
void cache_detruire(struct cache *c);

struct morceaux decouper(const struct cache *c, uint64_t adresse);
bool acceder(struct cache *c, uint64_t adresse);
size_t lire_zone(struct cache *c, uint64_t adresse, size_t taille);

#endif
