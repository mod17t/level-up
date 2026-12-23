#include "zone.h"

/* La zone est une suite de blocs collés les uns aux autres. Chaque bloc commence par un en-tête ; sa taille compte
 * l'en-tête et reste un multiple de 16. Les adresses des en-têtes, donc des blocs rendus, sont des multiples de 16. */
struct entete {
    size_t taille;
    bool libre;
};

#define ENTETE 16
#define PLUS_PETIT_BLOC (ENTETE + ALIGNEMENT)

_Static_assert(sizeof(struct entete) == ENTETE, "un en-tête occupe un multiple de 16 octets");

static struct entete *entete_a(const struct zone *z, size_t position) {
    return (struct entete *)(z->debut + position);
}

void zone_init(struct zone *z, void *octets, size_t taille) {
    unsigned char *debut = octets;
    size_t perdus = (ALIGNEMENT - (uintptr_t)debut % ALIGNEMENT) % ALIGNEMENT;
    z->debut = debut;
    z->taille = 0;
    z->premier = NULL;
    z->compte = 0;
    if (taille < perdus + PLUS_PETIT_BLOC) return;
    z->debut = debut + perdus;
    z->taille = (taille - perdus) / ALIGNEMENT * ALIGNEMENT;
    struct entete *e = entete_a(z, 0);
    e->taille = z->taille;
    e->libre = true;
}

void *zone_allouer(struct zone *z, size_t taille) {
    /* Trop grand pour la zone : refusé avant tout arrondi, qui pourrait déborder. */
    if (taille == 0 || taille > z->taille) return NULL;
    size_t besoin = ENTETE + (taille + ALIGNEMENT - 1) / ALIGNEMENT * ALIGNEMENT;
    size_t position = 0;
    while (position < z->taille) {
        struct entete *e = entete_a(z, position);
        if (e->libre && e->taille >= besoin) {
            if (e->taille - besoin >= PLUS_PETIT_BLOC) {
                struct entete *reste = entete_a(z, position + besoin);
                reste->taille = e->taille - besoin;
                reste->libre = true;
                e->taille = besoin;
            }
            e->libre = false;
            return z->debut + position + ENTETE;
        }
        position += e->taille;
    }
    return NULL;
}

/* Un seul parcours : chaque bloc libre absorbe tous les blocs libres qui le suivent. */
static void fusionner(struct zone *z) {
    size_t position = 0;
    while (position < z->taille) {
        struct entete *e = entete_a(z, position);
        size_t suivante = position + e->taille;
        if (e->libre && suivante < z->taille && entete_a(z, suivante)->libre) {
            e->taille += entete_a(z, suivante)->taille;
        } else {
            position = suivante;
        }
    }
}

void zone_rendre(struct zone *z, void *bloc) {
    if (bloc == NULL) return;
    struct entete *e = (struct entete *)((unsigned char *)bloc - ENTETE);
    e->libre = true;
    fusionner(z);
}
