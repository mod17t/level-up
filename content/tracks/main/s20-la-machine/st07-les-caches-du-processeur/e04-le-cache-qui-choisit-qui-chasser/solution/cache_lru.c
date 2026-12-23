#include "cache_lru.h"

#include <stdlib.h>

struct ligne {
    bool valide;
    uint64_t etiquette;
    uint64_t dernier_acces;  // l'heure du cache au dernier accès à cette ligne
};

struct cache {
    size_t nb_ensembles;
    size_t nb_voies;
    size_t taille_ligne;
    uint64_t heure;  // avance de 1 à chaque accès
    struct ligne *lignes;  // l'ensemble e occupe les cases e * nb_voies à e * nb_voies + nb_voies - 1
    struct statistiques stats;
};

struct cache *cache_creer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne) {
    if (nb_ensembles == 0 || nb_voies == 0 || taille_ligne == 0) {
        return NULL;
    }
    struct cache *c = calloc(1, sizeof *c);
    if (c == NULL) {
        return NULL;
    }
    c->lignes = calloc(nb_ensembles * nb_voies, sizeof *c->lignes);
    if (c->lignes == NULL) {
        free(c);
        return NULL;
    }
    c->nb_ensembles = nb_ensembles;
    c->nb_voies = nb_voies;
    c->taille_ligne = taille_ligne;
    return c;
}

void cache_detruire(struct cache *c) {
    if (c == NULL) {
        return;
    }
    free(c->lignes);
    free(c);
}

/* La ligne qui contient cette adresse, ou NULL. */
static struct ligne *chercher(const struct cache *c, uint64_t adresse) {
    uint64_t bloc = adresse / c->taille_ligne;
    struct ligne *ensemble = c->lignes + (bloc % c->nb_ensembles) * c->nb_voies;
    for (size_t v = 0; v < c->nb_voies; v++) {
        if (ensemble[v].valide && ensemble[v].etiquette == bloc / c->nb_ensembles) {
            return &ensemble[v];
        }
    }
    return NULL;
}

/* La ligne à remplir : une place vide, sinon la moins récemment utilisée. */
static struct ligne *choisir_place(const struct cache *c, uint64_t adresse) {
    uint64_t bloc = adresse / c->taille_ligne;
    struct ligne *ensemble = c->lignes + (bloc % c->nb_ensembles) * c->nb_voies;
    struct ligne *choix = &ensemble[0];
    for (size_t v = 0; v < c->nb_voies; v++) {
        if (!ensemble[v].valide) {
            return &ensemble[v];
        }
        if (ensemble[v].dernier_acces < choix->dernier_acces) {
            choix = &ensemble[v];
        }
    }
    return choix;
}

bool cache_acceder(struct cache *c, uint64_t adresse) {
    c->heure++;
    struct ligne *ligne = chercher(c, adresse);
    if (ligne != NULL) {
        c->stats.touches++;
        ligne->dernier_acces = c->heure;
        return true;
    }
    c->stats.defauts++;
    ligne = choisir_place(c, adresse);
    if (ligne->valide) {
        c->stats.evictions++;
    }
    ligne->valide = true;
    ligne->etiquette = adresse / c->taille_ligne / c->nb_ensembles;
    ligne->dernier_acces = c->heure;
    return false;
}

bool cache_contient(const struct cache *c, uint64_t adresse) {
    return chercher(c, adresse) != NULL;
}

struct statistiques cache_statistiques(const struct cache *c) {
    return c->stats;
}
