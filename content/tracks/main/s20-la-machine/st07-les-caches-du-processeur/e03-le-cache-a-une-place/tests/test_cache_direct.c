#include "epreuve.h"
#include "cache_direct.h"

TEST(decoupage, "L'adresse 72, avec 4 ensembles et des lignes de 16 octets") {
    struct cache *c = cache_creer(4, 16);
    struct morceaux m = decouper(c, 72);
    EGAL(8, m.decalage, "décalage de l'adresse 72");
    EGAL(0, m.ensemble, "ensemble de l'adresse 72");
    EGAL(1, m.etiquette, "étiquette de l'adresse 72");
    cache_detruire(c);
}

TEST(suite_du_cours, "La suite du cours : 0, 4, 20, 64, 8, 28") {
    struct cache *c = cache_creer(4, 16);
    const uint64_t adresses[] = {0, 4, 20, 64, 8, 28};
    const bool touche[] = {false, true, false, false, false, true};
    for (size_t i = 0; i < 6; i++) {
        EGAL(touche[i], acceder(c, adresses[i]), "accès n° %zu, adresse %d (1 = touche)", i + 1, (int)adresses[i]);
    }
    EGAL(2, c->touches, "compteur de touches");
    EGAL(4, c->defauts, "compteur de défauts");
    cache_detruire(c);
}

TEST(zone_a_cheval, "Lire 4 octets à partir de l'adresse 14 touche deux lignes") {
    struct cache *c = cache_creer(4, 16);
    EGAL(2, lire_zone(c, 14, 4), "première lecture : défauts");
    EGAL(0, lire_zone(c, 14, 4), "seconde lecture : défauts");
    EGAL(2, c->touches, "compteur de touches après les deux lectures");
    cache_detruire(c);
}
