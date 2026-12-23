#include <stdalign.h>
#include "epreuve.h"
#include "zone.h"

static alignas(16) unsigned char octets[1024];

TEST(premier_bloc, "Étape 1 : un bloc bien placé") {
    struct zone z;
    zone_init(&z, octets, sizeof octets);
    unsigned char *p = zone_allouer(&z, 100);
    VRAI(p != NULL, "une demande de 100 octets dans une zone de 1024 réussit");
    EGAL(0, (uintptr_t)p % 16, "reste de l'adresse divisée par 16");
    VRAI(p >= octets && p + 100 <= octets + 1024, "les 100 octets sont dans la zone");
}

TEST(zone_decalee, "Étape 1 : une zone qui ne commence pas à un multiple de 16") {
    struct zone z;
    zone_init(&z, octets + 5, 1000);
    unsigned char *p = zone_allouer(&z, 100);
    VRAI(p != NULL, "une demande de 100 octets dans une zone de 1000 réussit");
    EGAL(0, (uintptr_t)p % 16, "reste de l'adresse divisée par 16");
    VRAI(p >= octets + 5 && p + 100 <= octets + 1005, "les 100 octets sont dans la zone");
}

TEST(refus, "Étape 1 : les demandes refusées") {
    struct zone z;
    zone_init(&z, octets, sizeof octets);
    VRAI(zone_allouer(&z, 0) == NULL, "zone_allouer(&z, 0) rend NULL");
    VRAI(zone_allouer(&z, 1025) == NULL, "zone_allouer(&z, 1025) rend NULL dans une zone de 1024 octets");
    VRAI(zone_allouer(&z, 800) != NULL, "une demande de 800 octets réussit");
}

TEST(decoupe, "Étape 2 : plusieurs blocs dans la zone") {
    struct zone z;
    zone_init(&z, octets, sizeof octets);
    unsigned char *a = zone_allouer(&z, 100);
    unsigned char *b = zone_allouer(&z, 200);
    unsigned char *c = zone_allouer(&z, 30);
    VRAI(a != NULL && b != NULL && c != NULL, "trois blocs de 100, 200 et 30 octets tiennent dans la zone");
    VRAI(a + 100 <= b || b + 200 <= a, "les blocs de 100 et 200 octets sont séparés");
    VRAI(b + 200 <= c || c + 30 <= b, "les blocs de 200 et 30 octets sont séparés");
    VRAI(a + 100 <= c || c + 30 <= a, "les blocs de 100 et 30 octets sont séparés");
}

TEST(reutiliser, "Étape 3 : un bloc rendu ressert") {
    struct zone z;
    zone_init(&z, octets, sizeof octets);
    unsigned char *a = zone_allouer(&z, 800);
    VRAI(a != NULL, "une demande de 800 octets réussit");
    VRAI(zone_allouer(&z, 800) == NULL, "un second bloc de 800 octets ne tient pas");
    zone_rendre(&z, a);
    VRAI(zone_allouer(&z, 800) != NULL, "après zone_rendre, 800 octets sont de nouveau disponibles");
}

TEST(fusion, "Étape 4 : deux blocs voisins n'en font plus qu'un") {
    struct zone z;
    zone_init(&z, octets, sizeof octets);
    unsigned char *a = zone_allouer(&z, 400);
    unsigned char *b = zone_allouer(&z, 400);
    VRAI(a != NULL && b != NULL, "deux blocs de 400 octets tiennent dans la zone");
    zone_rendre(&z, a);
    zone_rendre(&z, b);
    VRAI(zone_allouer(&z, 800) != NULL, "les deux blocs rendus, 800 octets d'un seul tenant sont disponibles");
}
