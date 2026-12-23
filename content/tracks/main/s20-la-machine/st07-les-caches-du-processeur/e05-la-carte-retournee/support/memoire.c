#include "memoire.h"

#include <stdlib.h>
#include <string.h>

#include "banc.h"

/* Le cache est une file de numéros de bloc, du plus récent au plus ancien : pleinement associatif, règle LRU. */
struct memoire {
    int32_t *cases;
    size_t file[NB_LIGNES_CACHE];
    size_t nb_en_cache;
    size_t defauts;
    long en_main;
    long max_en_main;
};

struct memoire *banc_creer(size_t nb_cases) {
    struct memoire *m = calloc(1, sizeof *m);
    if (m == NULL) {
        abort();
    }
    m->cases = malloc(nb_cases * sizeof *m->cases);
    if (m->cases == NULL && nb_cases > 0) {
        abort();
    }
    for (size_t i = 0; i < nb_cases; i++) {
        m->cases[i] = -777;
    }
    return m;
}

void banc_detruire(struct memoire *m) {
    free(m->cases);
    free(m);
}

void banc_poser(struct memoire *m, size_t i, int32_t valeur) {
    m->cases[i] = valeur;
}

int32_t banc_regarder(const struct memoire *m, size_t i) {
    return m->cases[i];
}

size_t banc_defauts(const struct memoire *m) {
    return m->defauts;
}

size_t banc_max_en_main(const struct memoire *m) {
    return (size_t)m->max_en_main;
}

static void passer_par_le_cache(struct memoire *m, size_t i) {
    size_t bloc = i / CASES_PAR_LIGNE;
    size_t rang = 0;
    while (rang < m->nb_en_cache && m->file[rang] != bloc) {
        rang++;
    }
    if (rang == m->nb_en_cache) {
        m->defauts++;
        if (m->nb_en_cache < NB_LIGNES_CACHE) {
            m->nb_en_cache++;
        } else {
            rang--;
        }
    }
    memmove(m->file + 1, m->file, rang * sizeof m->file[0]);
    m->file[0] = bloc;
}

int32_t lire(struct memoire *m, size_t i) {
    int32_t valeur = m->cases[i];
    passer_par_le_cache(m, i);
    m->en_main++;
    if (m->en_main > m->max_en_main) {
        m->max_en_main = m->en_main;
    }
    return valeur;
}

void ecrire(struct memoire *m, size_t i, int32_t valeur) {
    m->cases[i] = valeur;
    passer_par_le_cache(m, i);
    m->en_main--;
}
