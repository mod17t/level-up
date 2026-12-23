#include "zone.h"

/* Prépare la zone : `taille` octets à partir de `octets`, tous libres. */
void zone_init(struct zone *z, void *octets, size_t taille) {
    z->debut = octets;
    z->taille = taille;
    z->premier = NULL;
    z->compte = 0;
}

/* Rend l'adresse d'un bloc d'au moins `taille` octets, ou NULL. */
void *zone_allouer(struct zone *z, size_t taille) {
    (void)z;
    (void)taille;
    return NULL;
}

/* Rend à la zone un bloc obtenu par zone_allouer. */
void zone_rendre(struct zone *z, void *bloc) {
    (void)z;
    (void)bloc;
}
