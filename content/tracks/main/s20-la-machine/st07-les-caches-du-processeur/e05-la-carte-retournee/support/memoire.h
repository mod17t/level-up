#ifndef MEMOIRE_H
#define MEMOIRE_H

#include <stddef.h>
#include <stdint.h>

/* Une mémoire de cases int32_t, vue à travers un cache qui compte ses défauts. */
struct memoire;

int32_t lire(struct memoire *m, size_t i);
void ecrire(struct memoire *m, size_t i, int32_t valeur);

#endif
