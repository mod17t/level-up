#ifndef ZONE_H
#define ZONE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#define ALIGNEMENT 16

/* Une zone d'octets et de quoi la gérer. Aucun test ne lit ces champs : utilise-les comme tu veux. */
struct zone {
    unsigned char *debut;
    size_t taille;
    void *premier;
    size_t compte;
};

void zone_init(struct zone *z, void *octets, size_t taille);
void *zone_allouer(struct zone *z, size_t taille);
void zone_rendre(struct zone *z, void *bloc);

#endif
