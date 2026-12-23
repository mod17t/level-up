#ifndef SERIE_H
#define SERIE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/* Les cases 0 à taille - 1 contiennent les mesures ; le bloc en compte capacite. */
struct serie {
    int32_t *cases;
    size_t taille;
    size_t capacite;
};

void serie_creer(struct serie *s);
bool serie_reserver(struct serie *s, size_t capacite);
bool serie_ajouter(struct serie *s, int32_t mesure);
bool serie_retirer(struct serie *s, int32_t *mesure);
void serie_detruire(struct serie *s);

#endif
