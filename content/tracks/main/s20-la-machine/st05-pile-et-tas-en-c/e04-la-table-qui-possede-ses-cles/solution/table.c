#include "table.h"

#include <string.h>

struct maillon {
    char *cle;
    int32_t valeur;
    struct maillon *suivant;
};

struct table {
    struct maillon **cases;
    size_t nombre_de_cases;
    size_t taille;
};

static size_t case_de(const struct table *t, const char *cle) {
    return hacher(cle) % t->nombre_de_cases;
}

static struct maillon *chercher(const struct table *t, const char *cle) {
    struct maillon *m = t->cases[case_de(t, cle)];
    while (m != NULL && strcmp(m->cle, cle) != 0) m = m->suivant;
    return m;
}

/* Rend un maillon complet, ou NULL sans rien garder en mémoire. L'appelant en devient propriétaire. */
static struct maillon *maillon_creer(const char *cle, int32_t valeur) {
    struct maillon *m = malloc(sizeof *m);
    if (m == NULL) return NULL;
    size_t octets = strlen(cle) + 1;
    m->cle = malloc(octets);
    if (m->cle == NULL) {
        free(m);
        return NULL;
    }
    memcpy(m->cle, cle, octets);
    m->valeur = valeur;
    m->suivant = NULL;
    return m;
}

static void maillon_detruire(struct maillon *m) {
    free(m->cle);
    free(m);
}

struct table *table_creer(size_t cases) {
    struct table *t = malloc(sizeof *t);
    if (t == NULL) return NULL;
    t->cases = calloc(cases, sizeof *t->cases);
    if (t->cases == NULL) {
        free(t);
        return NULL;
    }
    t->nombre_de_cases = cases;
    t->taille = 0;
    return t;
}

bool table_mettre(struct table *t, const char *cle, int32_t valeur) {
    struct maillon *connu = chercher(t, cle);
    if (connu != NULL) {
        connu->valeur = valeur;
        return true;
    }
    struct maillon *m = maillon_creer(cle, valeur);
    if (m == NULL) return false;
    size_t i = case_de(t, cle);
    m->suivant = t->cases[i];
    t->cases[i] = m;
    t->taille++;
    return true;
}

bool table_lire(const struct table *t, const char *cle, int32_t *valeur) {
    const struct maillon *m = chercher(t, cle);
    if (m == NULL) return false;
    *valeur = m->valeur;
    return true;
}

bool table_retirer(struct table *t, const char *cle) {
    struct maillon *m = chercher(t, cle);
    if (m == NULL) return false;
    size_t i = case_de(t, cle);
    if (t->cases[i] == m) {
        t->cases[i] = m->suivant;
    } else {
        struct maillon *avant = t->cases[i];
        while (avant->suivant != m) avant = avant->suivant;
        avant->suivant = m->suivant;
    }
    maillon_detruire(m);
    t->taille--;
    return true;
}

size_t table_taille(const struct table *t) {
    return t->taille;
}

void table_detruire(struct table *t) {
    if (t == NULL) return;
    for (size_t i = 0; i < t->nombre_de_cases; i++) {
        struct maillon *m = t->cases[i];
        while (m != NULL) {
            struct maillon *suivant = m->suivant;
            maillon_detruire(m);
            m = suivant;
        }
    }
    free(t->cases);
    free(t);
}
