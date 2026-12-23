#ifndef LIEUR_H
#define LIEUR_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include "p8o.h"

#define TAILLE_IMAGE 256

/* Un fichier objet, tel qu'il a été lu. */
struct fichier {
    const uint8_t *octets;
    size_t taille;
};

/* Un symbole et son adresse finale. */
struct adresse {
    char nom[9];
    uint8_t adresse;
};

/* Ce que l'édition des liens produit. */
struct programme {
    uint8_t image[TAILLE_IMAGE];
    size_t taille;
    struct adresse *carte;
    size_t nb_carte;
};

enum lien { LIEN_OK, LIEN_FICHIER_INVALIDE, LIEN_TROP_GRAND, LIEN_DEJA_DEFINI, LIEN_SYMBOLE_ABSENT, LIEN_MEMOIRE };

/* Où se trouve l'erreur. */
struct erreur {
    size_t module;
    char nom[9];
};

enum lien lier(const struct fichier fichiers[], size_t nb, struct programme *p, struct erreur *e);
void programme_liberer(struct programme *p);

/* Les tests remplacent malloc, calloc et realloc par des versions qui peuvent échouer sur commande. */
void *malloc_surveille(size_t octets);
void *calloc_surveille(size_t nombre, size_t octets);
void *realloc_surveille(void *bloc, size_t octets);
#define malloc(octets) malloc_surveille(octets)
#define calloc(nombre, octets) calloc_surveille(nombre, octets)
#define realloc(bloc, octets) realloc_surveille(bloc, octets)

#endif
