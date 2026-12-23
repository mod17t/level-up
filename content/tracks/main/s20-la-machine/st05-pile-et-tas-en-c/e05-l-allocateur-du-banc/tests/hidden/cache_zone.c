#include <stdlib.h>
#include <string.h>
#include "epreuve.h"
#include "zone.h"

/* Surveille un allocateur : retient les blocs en service et vérifie la promesse de l'énoncé après chaque appel. */
#define BLOCS_MAX 600
/* Octets que l'allocateur peut garder pour lui autour d'une demande (énoncé). */
#define MARGE 160

struct suivi {
    struct zone zone;
    unsigned char *octets;     /* bloc de malloc : `decalage` octets témoins, puis la zone */
    size_t decalage;
    size_t taille;
    struct {
        unsigned char *adresse;
        size_t taille;
        unsigned char motif;
    } blocs[BLOCS_MAX];
    size_t nombre;
    unsigned char motif;
};

static unsigned char *zone_de(const struct suivi *s) { return s->octets + s->decalage; }

/* Une zone neuve de `taille` octets, commencée à `decalage` octets d'un multiple de 16. */
static void suivi_creer(struct suivi *s, size_t taille, size_t decalage) {
    memset(s, 0xA7, sizeof *s);
    s->decalage = decalage;
    s->taille = taille;
    s->nombre = 0;
    s->motif = 0;
    s->octets = malloc(decalage + taille);
    memset(s->octets, 0xC3, decalage + taille);
    zone_init(&s->zone, zone_de(s), taille);
}

/* Plus long espace d'un seul tenant sans aucun octet confié à l'appelant. */
static size_t plus_grand_espace(const struct suivi *s) {
    const unsigned char *fin = zone_de(s) + s->taille;
    const unsigned char *position = zone_de(s);
    size_t meilleur = 0;
    while (position < fin) {
        const unsigned char *prochain = fin;
        size_t taille = 0;
        for (size_t i = 0; i < s->nombre; i++)
            if (s->blocs[i].adresse >= position && s->blocs[i].adresse < prochain) {
                prochain = s->blocs[i].adresse;
                taille = s->blocs[i].taille;
            }
        if ((size_t)(prochain - position) > meilleur) meilleur = (size_t)(prochain - position);
        position = prochain + taille;
    }
    return meilleur;
}

static void controler_contenu(const struct suivi *s, size_t i) {
    for (size_t k = 0; k < s->blocs[i].taille; k++)
        VRAI(s->blocs[i].adresse[k] == s->blocs[i].motif, "Le contenu d'un bloc en service ne change pas tant qu'il n'est pas rendu");
}

static void controler_temoins(const struct suivi *s) {
    for (size_t k = 0; k < s->decalage; k++) VRAI(s->octets[k] == 0xC3, "L'allocateur n'écrit rien avant le début de la zone");
}

/* Demande un bloc, contrôle la réponse, le remplit d'un motif. Rend son adresse, ou NULL. */
static unsigned char *suivi_allouer(struct suivi *s, size_t taille) {
    size_t espace = plus_grand_espace(s);
    unsigned char *p = zone_allouer(&s->zone, taille);
    controler_temoins(s);
    if (p == NULL) {
        FAUX(taille > 0 && espace >= MARGE && espace - MARGE >= taille, "Une demande réussit quand un espace libre d'un seul tenant la dépasse de 160 octets");
        return NULL;
    }
    VRAI(taille > 0, "Une demande de zéro octet rend NULL");
    VRAI((uintptr_t)p % ALIGNEMENT == 0, "L'adresse rendue est un multiple de 16");
    uintptr_t debut = (uintptr_t)zone_de(s);
    VRAI((uintptr_t)p >= debut && (uintptr_t)p - debut <= s->taille && taille <= s->taille - ((uintptr_t)p - debut), "Un bloc rendu tient tout entier dans la zone");
    for (size_t i = 0; i < s->nombre; i++)
        VRAI(p + taille <= s->blocs[i].adresse || s->blocs[i].adresse + s->blocs[i].taille <= p, "Deux blocs en service ne partagent aucun octet");
    if (s->nombre == BLOCS_MAX) exit(3);
    s->motif = (unsigned char)(s->motif % 250 + 1);
    s->blocs[s->nombre].adresse = p;
    s->blocs[s->nombre].taille = taille;
    s->blocs[s->nombre].motif = s->motif;
    memset(p, s->motif, taille);
    s->nombre++;
    return p;
}

/* Rend le bloc numéro i (dans l'ordre des demandes encore en service), après avoir contrôlé son contenu. */
static void suivi_rendre(struct suivi *s, size_t i) {
    controler_contenu(s, i);
    unsigned char *p = s->blocs[i].adresse;
    for (size_t k = i + 1; k < s->nombre; k++) s->blocs[k - 1] = s->blocs[k];
    s->nombre--;
    zone_rendre(&s->zone, p);
    controler_temoins(s);
}

/* Contrôle tous les blocs en service, les rend, puis redemande la zone presque entière. */
static void suivi_finir(struct suivi *s) {
    for (size_t i = 0; i < s->nombre; i++) controler_contenu(s, i);
    while (s->nombre > 0) suivi_rendre(s, s->nombre / 2);
    if (s->taille > MARGE) {
        VRAI(suivi_allouer(s, s->taille - MARGE) != NULL, "Une fois tous les blocs rendus, la zone entière est de nouveau disponible");
        suivi_rendre(s, 0);
    }
    free(s->octets);
}

TEST(demandes_enormes, "Demandes énormes") {
    struct suivi s;
    suivi_creer(&s, 4096, 0);
    for (size_t k = 0; k <= 64; k++) {
        VRAI(zone_allouer(&s.zone, SIZE_MAX - k) == NULL, "Une demande plus grande que la zone rend NULL, si énorme soit-elle");
        VRAI(zone_allouer(&s.zone, SIZE_MAX / 2 + k) == NULL, "Une demande plus grande que la zone rend NULL, si énorme soit-elle");
        VRAI(zone_allouer(&s.zone, 4097 + k) == NULL, "Une demande plus grande que la zone rend NULL, même de peu");
    }
    VRAI(zone_allouer(&s.zone, 0) == NULL, "Une demande de zéro octet rend NULL");
    VRAI(suivi_allouer(&s, 1000) != NULL, "Une demande refusée n'abîme pas la zone");
    suivi_finir(&s);
}

TEST(zone_decalee, "Zone qui commence n'importe où") {
    for (size_t decalage = 1; decalage < 16; decalage++) {
        struct suivi s;
        suivi_creer(&s, 1000 + decalage, decalage);
        for (size_t n = 1; n <= 40; n += 13) suivi_allouer(&s, n);
        suivi_finir(&s);
    }
}

TEST(zones_minuscules, "Zones trop petites pour servir") {
    for (size_t taille = 0; taille < 200; taille++) {
        struct suivi s;
        suivi_creer(&s, taille, taille % 16);
        suivi_allouer(&s, taille);
        suivi_allouer(&s, 1);
        suivi_allouer(&s, 16);
        suivi_finir(&s);
    }
}

TEST(toutes_les_tailles, "Toutes les petites tailles") {
    struct suivi s;
    suivi_creer(&s, 60000, 3);
    for (size_t n = 1; n <= 150; n++) VRAI(suivi_allouer(&s, n) != NULL, "Une zone presque vide accepte les petites demandes");
    suivi_finir(&s);
}

TEST(remplir, "Zone remplie jusqu'au dernier bloc") {
    size_t tailles[] = {1, 16, 24, 32, 100};
    for (size_t k = 0; k < 5; k++) {
        struct suivi s;
        suivi_creer(&s, 6000, 0);
        while (suivi_allouer(&s, tailles[k]) != NULL) {}
        suivi_finir(&s);
    }
}

TEST(taille_exacte, "Bloc rendu puis repris à la même taille") {
    struct suivi s;
    suivi_creer(&s, 2000, 0);
    while (suivi_allouer(&s, 48) != NULL) {}
    size_t avant = s.nombre;
    for (size_t i = 0; i < avant; i++) {
        suivi_rendre(&s, i);
        VRAI(suivi_allouer(&s, 48) != NULL, "La place d'un bloc rendu accepte une demande de la même taille");
    }
    suivi_finir(&s);
}

/* Trois blocs voisins (ou presque) dans une zone pleine, rendus dans un ordre donné : leur place ne fait plus qu'une. */
static void fusionner_trois(size_t a, size_t b, size_t c) {
    struct suivi s;
    suivi_creer(&s, 8000, 0);
    while (suivi_allouer(&s, 200) != NULL) {}
    unsigned char *milieu = s.blocs[s.nombre / 2].adresse;
    /* Le plus proche avant et le plus proche après le bloc du milieu, quel que soit l'ordre choisi par l'allocateur. */
    unsigned char *trio[3] = {NULL, milieu, NULL};
    for (size_t i = 0; i < s.nombre; i++) {
        unsigned char *p = s.blocs[i].adresse;
        if (p < milieu && (!trio[0] || p > trio[0])) trio[0] = p;
        if (p > milieu && (!trio[2] || p < trio[2])) trio[2] = p;
    }
    size_t ordre[] = {a, b, c};
    for (int k = 0; k < 3; k++)
        for (size_t i = 0; i < s.nombre; i++)
            if (s.blocs[i].adresse == trio[ordre[k]]) {
                suivi_rendre(&s, i);
                break;
            }
    VRAI(suivi_allouer(&s, 450) != NULL, "Des blocs voisins rendus forment un seul espace, dans quelque ordre qu'on les rende");
    suivi_finir(&s);
}

TEST(fusion_ordres, "Trois voisins rendus dans tous les ordres") {
    fusionner_trois(0, 1, 2);
    fusionner_trois(0, 2, 1);
    fusionner_trois(1, 0, 2);
    fusionner_trois(1, 2, 0);
    fusionner_trois(2, 0, 1);
    fusionner_trois(2, 1, 0);
}

TEST(un_sur_deux, "Un bloc sur deux rendu") {
    struct suivi s;
    suivi_creer(&s, 8000, 0);
    while (suivi_allouer(&s, 100) != NULL) {}
    for (size_t i = 0; i < s.nombre; i++) suivi_rendre(&s, i);
    suivi_allouer(&s, 700);
    while (suivi_allouer(&s, 90) != NULL) {}
    suivi_finir(&s);
}

TEST(rendre_null, "Rendre NULL") {
    struct suivi s;
    suivi_creer(&s, 1000, 0);
    zone_rendre(&s.zone, NULL);
    suivi_allouer(&s, 100);
    zone_rendre(&s.zone, NULL);
    suivi_finir(&s);
}

TEST(deux_zones, "Deux zones à la fois") {
    struct suivi *a = malloc(sizeof *a);
    struct suivi *b = malloc(sizeof *b);
    suivi_creer(a, 3000, 0);
    suivi_creer(b, 5000, 5);
    for (size_t n = 10; n < 100; n += 10) {
        suivi_allouer(a, n);
        suivi_allouer(b, 2 * n);
    }
    while (a->nombre > 3) suivi_rendre(a, 1);
    for (size_t n = 10; n < 100; n += 10) suivi_allouer(b, n);
    suivi_finir(a);
    suivi_finir(b);
    free(a);
    free(b);
}

TEST(preparer_de_nouveau, "Zone préparée une seconde fois") {
    unsigned char *octets = malloc(1000);
    struct zone z;
    for (int tour = 0; tour < 3; tour++) {
        zone_init(&z, octets, 1000);
        VRAI(zone_allouer(&z, 800) != NULL, "zone_init rend toute la zone disponible, quel que soit son contenu");
    }
    free(octets);
}

static uint32_t graine = 20;
static uint32_t hasard(uint32_t borne) {
    graine = graine * 1103515245u + 12345u;
    return (graine >> 8) % borne;
}

TEST(longue_vie, "Des milliers de demandes et de retours mêlés") {
    struct suivi *s = malloc(sizeof *s);
    suivi_creer(s, 20000, 7);
    for (int tour = 0; tour < 6000; tour++) {
        if (s->nombre > 0 && hasard(100) < 48) suivi_rendre(s, hasard((uint32_t)s->nombre));
        else suivi_allouer(s, hasard(10) == 0 ? hasard(3000) : hasard(200));
    }
    suivi_finir(s);
    free(s);
}
