#include "epreuve.h"
#include "mesures.h"

TEST(extremes_simples, "Plus petite et plus grande de cinq mesures") {
    int32_t t[] = {12, 7, 30, -4, 9};
    int32_t mini = 0;
    int32_t maxi = 0;
    VRAI(extremes(t, 5, &mini, &maxi), "extremes rend true quand il y a des mesures");
    EGAL(-4, mini, "la plus petite de {12, 7, 30, -4, 9}");
    EGAL(30, maxi, "la plus grande de {12, 7, 30, -4, 9}");
}

TEST(inverser_cinq, "Cinq mesures à l'envers") {
    int32_t t[] = {1, 2, 3, 4, 5};
    int32_t attendu[] = {5, 4, 3, 2, 1};
    inverser(t, 5);
    EGAL_TABLEAU(attendu, t, 5, "inverser {1, 2, 3, 4, 5}");
}

TEST(inverser_quatre, "Quatre mesures à l'envers") {
    int32_t t[] = {10, 20, 30, 40};
    int32_t attendu[] = {40, 30, 20, 10};
    inverser(t, 4);
    EGAL_TABLEAU(attendu, t, 4, "inverser {10, 20, 30, 40}");
}

TEST(deplacer_separes, "Copie entre deux morceaux séparés") {
    int32_t t[] = {1, 2, 3, 0, 0, 0};
    int32_t attendu[] = {1, 2, 3, 0, 1, 2};
    deplacer(t, 0, 4, 2);
    EGAL_TABLEAU(attendu, t, 6, "deplacer(t, 0, 4, 2) sur {1, 2, 3, 0, 0, 0}");
}

TEST(deplacer_vers_le_debut, "Tout glisse d'une case vers le début") {
    int32_t t[] = {1, 2, 3, 4, 5};
    int32_t attendu[] = {2, 3, 4, 5, 5};
    deplacer(t, 1, 0, 4);
    EGAL_TABLEAU(attendu, t, 5, "deplacer(t, 1, 0, 4) sur {1, 2, 3, 4, 5}");
}
