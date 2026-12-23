#ifndef BANC_H
#define BANC_H

#include "memoire.h"

/* Côté tests : fabriquer la mémoire, la remplir et la relire sans passer par le cache, lire les compteurs. */
#define NB_LIGNES_CACHE 32
#define CASES_PAR_LIGNE 16

struct memoire *banc_creer(size_t nb_cases);
void banc_detruire(struct memoire *m);
void banc_poser(struct memoire *m, size_t i, int32_t valeur);
int32_t banc_regarder(const struct memoire *m, size_t i);
size_t banc_defauts(const struct memoire *m);
size_t banc_max_en_main(const struct memoire *m);

#endif
