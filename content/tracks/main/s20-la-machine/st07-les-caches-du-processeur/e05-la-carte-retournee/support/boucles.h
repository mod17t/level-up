#ifndef BOUCLES_H
#define BOUCLES_H

#include <stddef.h>

#include "memoire.h"

void sommes_par_colonne(struct memoire *m, size_t carte, size_t totaux, size_t lignes, size_t colonnes);
void transposer(struct memoire *m, size_t source, size_t destination, size_t lignes, size_t colonnes);

#endif
