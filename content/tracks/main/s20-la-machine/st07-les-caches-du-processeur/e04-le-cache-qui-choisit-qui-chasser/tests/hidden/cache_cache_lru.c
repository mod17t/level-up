#include <stdlib.h>
#include <string.h>

#include "epreuve.h"
#include "cache_lru.h"

static struct cache *creer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne) {
    struct cache *c = cache_creer(nb_ensembles, nb_voies, taille_ligne);
    VRAI(c != NULL, "Un cache aux tailles non nulles doit être créé");
    return c;
}

/* Modèle de comparaison : la liste de tous les blocs lus, du plus récent au plus ancien, sans doublon. Un bloc est présent s'il est
 * parmi les nb_voies premiers de son ensemble dans cette liste. */
struct modele {
    size_t nb_ensembles, nb_voies, taille_ligne, nb;
    uint64_t recents[2048];
    struct statistiques stats;
};

static bool modele_acceder(struct modele *m, uint64_t adresse) {
    uint64_t bloc = adresse / m->taille_ligne;
    size_t rang = 0, i = 0;
    while (i < m->nb && m->recents[i] != bloc) {
        rang += m->recents[i] % m->nb_ensembles == bloc % m->nb_ensembles;
        i++;
    }
    bool touche = i < m->nb && rang < m->nb_voies;
    bool nouveau = i == m->nb;
    if (nouveau) {
        VRAI(m->nb < 2048, "Le test ne doit pas dépasser son propre tableau");
        m->nb++;
    }
    memmove(m->recents + 1, m->recents, i * sizeof m->recents[0]);
    m->recents[0] = bloc;
    if (touche) {
        m->stats.touches++;
    } else {
        m->stats.defauts++;
        m->stats.evictions += rang >= m->nb_voies;
    }
    return touche;
}

static uint32_t hasard(uint32_t *etat) {
    *etat = *etat * 1664525u + 1013904223u;
    return *etat >> 8;
}

static void comparer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne, uint32_t etendue, uint64_t base) {
    struct cache *c = creer(nb_ensembles, nb_voies, taille_ligne);
    struct modele *m = calloc(1, sizeof *m);
    m->nb_ensembles = nb_ensembles;
    m->nb_voies = nb_voies;
    m->taille_ligne = taille_ligne;
    uint32_t etat = 1874;
    for (int i = 0; i < 4000; i++) {
        uint64_t adresse = base + hasard(&etat) % etendue;
        EGAL(modele_acceder(m, adresse), cache_acceder(c, adresse), "Une touche ou un défaut est mal prévu dans une longue suite d'accès");
        struct statistiques s = cache_statistiques(c);
        EGAL(m->stats.touches, s.touches, "Le compteur de touches est faux dans une longue suite d'accès");
        EGAL(m->stats.defauts, s.defauts, "Le compteur de défauts est faux dans une longue suite d'accès");
        EGAL(m->stats.evictions, s.evictions, "Le compteur d'évictions est faux dans une longue suite d'accès");
    }
    free(m);
    cache_detruire(c);
}

TEST(correspondance_directe, "Une seule voie") {
    comparer(8, 1, 16, 1024, 0);
}

TEST(pleinement_associatif, "Un seul ensemble") {
    comparer(1, 8, 32, 1024, 0);
}

TEST(plusieurs_voies, "Plusieurs ensembles, plusieurs voies") {
    comparer(4, 4, 64, 4096, 0);
    comparer(16, 3, 16, 2048, 0);
}

TEST(grandes_adresses, "Adresses de 64 bits") {
    comparer(4, 2, 64, 2048, 0x7ffd00000000);
    struct cache *c = creer(4, 2, 64);
    cache_acceder(c, 64);
    FAUX(cache_acceder(c, 64 + ((uint64_t)1 << 44)), "Deux adresses très éloignées ne sont pas dans la même ligne");
    cache_detruire(c);
}

TEST(regarder_sans_toucher, "cache_contient ne change rien") {
    struct cache *c = creer(1, 2, 16);
    FAUX(cache_contient(c, 0), "Un cache neuf ne contient pas l'adresse 0");
    cache_acceder(c, 0);
    cache_acceder(c, 16);
    for (int i = 0; i < 5; i++) {
        VRAI(cache_contient(c, 15), "Une ligne chargée contient tous ses octets");
    }
    struct statistiques s = cache_statistiques(c);
    EGAL(0, s.touches, "Regarder le cache ne compte pas comme une touche");
    EGAL(2, s.defauts, "Regarder le cache ne compte pas comme un défaut");
    cache_acceder(c, 32);
    FAUX(cache_contient(c, 0), "Regarder une ligne ne la rend pas plus récente");
    VRAI(cache_contient(c, 16), "La ligne utilisée le plus récemment est gardée");
    cache_detruire(c);
}

TEST(places_vides, "Une place vide passe avant une éviction") {
    struct cache *c = creer(2, 4, 16);
    for (uint64_t bloc = 0; bloc < 8; bloc++) {
        FAUX(cache_acceder(c, bloc * 16), "Le premier accès à un bloc est un défaut");
        EGAL(0, cache_statistiques(c).evictions, "Tant qu'il reste une place dans l'ensemble, personne n'est chassé");
    }
    cache_acceder(c, 8 * 16);
    EGAL(1, cache_statistiques(c).evictions, "Un ensemble plein doit chasser une ligne");
    VRAI(cache_contient(c, 16), "Une éviction ne touche que l'ensemble du nouveau bloc");
    cache_detruire(c);
}

TEST(creation_refusee, "Tailles nulles et destruction de NULL") {
    VRAI(cache_creer(0, 4, 16) == NULL, "Zéro ensemble doit être refusé");
    VRAI(cache_creer(4, 0, 16) == NULL, "Zéro voie doit être refusé");
    VRAI(cache_creer(4, 4, 0) == NULL, "Une ligne de zéro octet doit être refusée");
    cache_detruire(NULL);
}

TEST(deux_caches, "Deux caches à la fois") {
    struct cache *a = creer(2, 2, 16);
    struct cache *b = creer(2, 2, 16);
    cache_acceder(a, 0);
    FAUX(cache_acceder(b, 0), "Deux caches ne partagent rien");
    EGAL(1, cache_statistiques(a).defauts, "Chaque cache a ses propres compteurs");
    cache_detruire(a);
    VRAI(cache_acceder(b, 0), "Détruire un cache n'abîme pas les autres");
    cache_detruire(b);
}

TEST(longue_suite, "Beaucoup d'accès") {
    struct cache *c = creer(64, 8, 64);
    for (int tour = 0; tour < 8; tour++) {
        for (uint64_t adresse = 0; adresse < 65536; adresse += 4) {
            cache_acceder(c, adresse);
        }
    }
    EGAL(8 * 1024, cache_statistiques(c).defauts, "Un tableau deux fois plus grand que le cache est rechargé à chaque parcours");
    cache_detruire(c);
}
