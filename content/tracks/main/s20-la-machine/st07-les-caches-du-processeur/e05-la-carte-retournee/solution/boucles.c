#include "boucles.h"

void sommes_par_colonne(struct memoire *m, size_t carte, size_t totaux, size_t lignes, size_t colonnes) {
    for (size_t j = 0; j < colonnes; j++) {
        ecrire(m, totaux + j, 0);
    }
    for (size_t i = 0; i < lignes; i++) {
        for (size_t j = 0; j < colonnes; j++) {
            int32_t mesure = lire(m, carte + i * colonnes + j);
            ecrire(m, totaux + j, lire(m, totaux + j) + mesure);
        }
    }
}

#define BLOC 16

static size_t plus_petit(size_t a, size_t b) {
    return a < b ? a : b;
}

void transposer(struct memoire *m, size_t source, size_t destination, size_t lignes, size_t colonnes) {
    for (size_t debut_i = 0; debut_i < lignes; debut_i += BLOC) {
        size_t fin_i = plus_petit(debut_i + BLOC, lignes);
        for (size_t debut_j = 0; debut_j < colonnes; debut_j += BLOC) {
            size_t fin_j = plus_petit(debut_j + BLOC, colonnes);
            for (size_t i = debut_i; i < fin_i; i++) {
                for (size_t j = debut_j; j < fin_j; j++) {
                    ecrire(m, destination + j * lignes + i, lire(m, source + i * colonnes + j));
                }
            }
        }
    }
}
