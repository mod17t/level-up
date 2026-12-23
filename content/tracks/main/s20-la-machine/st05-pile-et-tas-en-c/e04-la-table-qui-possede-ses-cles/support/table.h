#ifndef TABLE_H
#define TABLE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>

struct table;              /* type incomplet : ses champs sont décrits dans table.c */

struct table *table_creer(size_t cases);
bool table_mettre(struct table *t, const char *cle, int32_t valeur);
bool table_lire(const struct table *t, const char *cle, int32_t *valeur);
bool table_retirer(struct table *t, const char *cle);
size_t table_taille(const struct table *t);
void table_detruire(struct table *t);

/* Fournie : un entier bien mélangé, toujours le même pour le même texte (FNV-1a, saison 8). */
uint32_t hacher(const char *cle);

/* Les tests remplacent malloc, calloc et realloc par des versions qui peuvent échouer sur commande. */
void *malloc_surveille(size_t octets);
void *calloc_surveille(size_t nombre, size_t octets);
void *realloc_surveille(void *bloc, size_t octets);
#define malloc(octets) malloc_surveille(octets)
#define calloc(nombre, octets) calloc_surveille(nombre, octets)
#define realloc(bloc, octets) realloc_surveille(bloc, octets)

#endif
