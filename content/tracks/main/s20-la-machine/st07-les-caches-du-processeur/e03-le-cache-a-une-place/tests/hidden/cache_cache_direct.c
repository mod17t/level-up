#include <stdlib.h>

#include "epreuve.h"
#include "cache_direct.h"

TEST(autres_tailles, "Découpage avec d'autres tailles") {
    struct cache *c = cache_creer(8, 64);
    struct morceaux m = decouper(c, 5 * 512 + 3 * 64 + 17);
    EGAL(17, m.decalage, "Le décalage est la place de l'octet dans sa ligne");
    EGAL(3, m.ensemble, "Le numéro d'ensemble dépend du bloc et du nombre d'ensembles");
    EGAL(5, m.etiquette, "L'étiquette est ce qui reste du numéro de bloc");
    EGAL(0, c->touches + c->defauts, "Découper une adresse ne compte pas comme un accès");
    cache_detruire(c);
    c = cache_creer(1, 32);
    m = decouper(c, 100);
    EGAL(0, m.ensemble, "Avec un seul ensemble, toutes les adresses y vont");
    EGAL(3, m.etiquette, "Avec un seul ensemble, l'étiquette est le numéro de bloc");
    cache_detruire(c);
}

TEST(grandes_adresses, "Adresses de 64 bits") {
    struct cache *c = cache_creer(256, 64);
    uint64_t adresse = 0x7ffd12345678;
    struct morceaux m = decouper(c, adresse);
    EGAL_HEXA(adresse >> 14, m.etiquette, "L'étiquette garde tous les bits hauts de l'adresse");
    FAUX(acceder(c, adresse), "Le premier accès à une grande adresse est un défaut");
    FAUX(acceder(c, adresse + ((uint64_t)1 << 40)), "Deux adresses très éloignées ne sont pas dans la même ligne");
    FAUX(acceder(c, adresse), "Le bloc chassé par une adresse éloignée n'est plus là");
    cache_detruire(c);
}

TEST(premier_acces, "Un cache vide ne contient pas l'adresse 0") {
    struct cache *c = cache_creer(16, 16);
    for (size_t i = 0; i < 16; i++) {
        FAUX(acceder(c, i * 16), "Dans un cache vide, le premier accès à chaque ligne est un défaut");
    }
    for (size_t i = 0; i < 16; i++) {
        VRAI(acceder(c, i * 16 + 15), "Une ligne chargée contient tous ses octets, jusqu'au dernier");
    }
    EGAL(16, c->touches, "Chaque touche compte une fois");
    EGAL(16, c->defauts, "Chaque défaut compte une fois");
    cache_detruire(c);
}

TEST(conflit, "Deux blocs dans le même ensemble") {
    struct cache *c = cache_creer(8, 32);
    for (int tour = 0; tour < 10; tour++) {
        FAUX(acceder(c, 40), "Deux blocs du même ensemble se chassent l'un l'autre");
        FAUX(acceder(c, 40 + 256), "Deux blocs du même ensemble se chassent l'un l'autre");
        EGAL(tour > 0, acceder(c, 64), "Un bloc d'un autre ensemble n'est pas chassé");
    }
    cache_detruire(c);
}

TEST(zones, "Zones de toutes les tailles") {
    struct cache *c = cache_creer(64, 16);
    EGAL(0, lire_zone(c, 14, 0), "Une zone vide ne coûte aucun défaut");
    EGAL(0, lire_zone(c, 0, 0), "Une zone vide ne coûte aucun défaut, même à l'adresse 0");
    EGAL(0, c->touches + c->defauts, "Une zone vide ne fait aucun accès");
    EGAL(1, lire_zone(c, 0, 16), "Une zone qui remplit exactement une ligne n'en touche pas une autre");
    EGAL(1, lire_zone(c, 31, 1), "Un seul octet touche une seule ligne");
    EGAL(3, lire_zone(c, 47, 18), "Une zone mal alignée touche aussi la ligne de son dernier octet");
    EGAL(5, c->defauts, "Une zone fait un seul accès par ligne touchée");
    EGAL(0, c->touches, "Une zone fait un seul accès par ligne touchée, sans touche en trop");
    EGAL(4, lire_zone(c, 0, 144), "Une zone déjà lue en partie ne coûte que les lignes absentes");
    EGAL(5, c->touches, "Les lignes déjà présentes d'une zone sont des touches");
    cache_detruire(c);
}

TEST(zone_plus_grande, "Une zone plus grande que le cache") {
    struct cache *c = cache_creer(4, 16);
    EGAL(8, lire_zone(c, 1024, 128), "Une zone plus grande que le cache charge toutes ses lignes");
    EGAL(8, lire_zone(c, 1024, 128), "La relire coûte autant : son début a été chassé par sa fin");
    EGAL(2, lire_zone(c, UINT64_MAX - 19, 20), "Une zone peut finir à la toute dernière adresse");
    cache_detruire(c);
}
