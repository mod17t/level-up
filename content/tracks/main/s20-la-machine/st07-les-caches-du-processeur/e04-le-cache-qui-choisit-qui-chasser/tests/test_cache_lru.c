#include "epreuve.h"
#include "cache_lru.h"

static struct cache *creer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne) {
    struct cache *c = cache_creer(nb_ensembles, nb_voies, taille_ligne);
    VRAI(c != NULL, "cache_creer(%zu, %zu, %zu) rend un cache, pas NULL", nb_ensembles, nb_voies, taille_ligne);
    return c;
}

TEST(suite_du_cours, "La suite du cours, avec 2 ensembles de 2 voies : 3 touches, 3 défauts") {
    struct cache *c = creer(2, 2, 16);
    const uint64_t adresses[] = {0, 4, 20, 64, 8, 28};
    const bool touche[] = {false, true, false, false, true, true};
    for (size_t i = 0; i < 6; i++) {
        EGAL(touche[i], cache_acceder(c, adresses[i]), "accès n° %zu, adresse %d (1 = touche)", i + 1, (int)adresses[i]);
    }
    struct statistiques s = cache_statistiques(c);
    EGAL(3, s.touches, "touches");
    EGAL(3, s.defauts, "défauts");
    EGAL(0, s.evictions, "évictions");
    cache_detruire(c);
}

TEST(le_moins_recent, "Un ensemble de 2 voies : A, B, A, C chasse B") {
    struct cache *c = creer(1, 2, 16);
    cache_acceder(c, 0);   // A
    cache_acceder(c, 16);  // B
    cache_acceder(c, 0);   // A
    cache_acceder(c, 32);  // C
    VRAI(cache_contient(c, 0), "A est encore dans le cache");
    FAUX(cache_contient(c, 16), "B est encore dans le cache");
    VRAI(cache_contient(c, 32), "C est dans le cache");
    EGAL(1, cache_statistiques(c).evictions, "évictions");
    cache_detruire(c);
}

TEST(refus, "cache_creer(0, 2, 16) rend NULL") {
    VRAI(cache_creer(0, 2, 16) == NULL, "cache_creer(0, 2, 16) rend NULL");
}
