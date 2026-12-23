#ifndef TEXTE_H
#define TEXTE_H

#include <stdbool.h>
#include <stddef.h>

size_t longueur(const char *s);
bool copier(char *destination, size_t capacite, const char *source);
int comparer(const char *a, const char *b);

#endif
