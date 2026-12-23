#include "serie.h"

#include <stdlib.h>

/* Série vide : aucun bloc n'est encore demandé. */
void serie_creer(struct serie *s) {
    s->cases = NULL;
    s->taille = 0;
    s->capacite = 0;
}

/* Agrandit le bloc à `capacite` cases s'il est plus petit. */
bool serie_reserver(struct serie *s, size_t capacite) {
    (void)s;
    (void)capacite;
    return false;          // à compléter
}

/* Range la mesure à la suite des autres, en agrandissant le bloc s'il est plein. */
bool serie_ajouter(struct serie *s, int32_t mesure) {
    // à compléter : que faire quand toutes les cases sont prises ?
    s->cases[s->taille] = mesure;
    s->taille++;
    return true;
}

/* Retire la dernière mesure et la range dans *mesure. */
bool serie_retirer(struct serie *s, int32_t *mesure) {
    (void)s;
    (void)mesure;
    return false;          // à compléter
}

/* Rend le bloc et remet la série à vide. */
void serie_detruire(struct serie *s) {
    (void)s;               // à compléter
}
