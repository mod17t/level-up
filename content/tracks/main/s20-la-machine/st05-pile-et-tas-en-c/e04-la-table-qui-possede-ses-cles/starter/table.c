#include "table.h"

#include <string.h>

/* Un maillon par clé ; les maillons d'une même case forment une liste. */
struct maillon {
    char *cle;
    int32_t valeur;
    struct maillon *suivant;
};

struct table {
    struct maillon **cases;    /* tableau de listes : cases[i] désigne le premier maillon de la case i, ou NULL */
    size_t nombre_de_cases;
    size_t taille;
};

struct table *table_creer(size_t cases) {
    (void)cases;
    return NULL;
}

bool table_mettre(struct table *t, const char *cle, int32_t valeur) {
    (void)t;
    (void)cle;
    (void)valeur;
    return false;
}

bool table_lire(const struct table *t, const char *cle, int32_t *valeur) {
    (void)t;
    (void)cle;
    (void)valeur;
    return false;
}

bool table_retirer(struct table *t, const char *cle) {
    (void)t;
    (void)cle;
    return false;
}

size_t table_taille(const struct table *t) {
    (void)t;
    return 0;
}

void table_detruire(struct table *t) {
    (void)t;
}
