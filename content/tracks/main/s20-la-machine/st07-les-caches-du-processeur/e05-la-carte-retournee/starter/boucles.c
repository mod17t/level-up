#include "boucles.h"

/* Résultat juste, mais trop de défauts : à réécrire. */
void sommes_par_colonne(struct memoire *m, size_t carte, size_t totaux, size_t lignes, size_t colonnes) {
    for (size_t j = 0; j < colonnes; j++) {
        int32_t total = 0;
        for (size_t i = 0; i < lignes; i++) {
            total += lire(m, carte + i * colonnes + j);
        }
        ecrire(m, totaux + j, total);
    }
}

/* Résultat juste, mais trop de défauts : à réécrire. */
void transposer(struct memoire *m, size_t source, size_t destination, size_t lignes, size_t colonnes) {
    for (size_t i = 0; i < lignes; i++) {
        for (size_t j = 0; j < colonnes; j++) {
            ecrire(m, destination + j * lignes + i, lire(m, source + i * colonnes + j));
        }
    }
}
