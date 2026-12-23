#include <stdlib.h>
#include "epreuve.h"
#include "mesures.h"

/* Copie n mesures dans un bloc de la taille exacte : lire ou écrire une case de plus se voit. */
static int32_t *exact(const int32_t *t, size_t n) {
    int32_t *b = malloc(n * sizeof *b);
    for (size_t i = 0; i < n; i++) b[i] = t[i];
    return b;
}

TEST(extremes_vide, "Aucune mesure") {
    int32_t mini = 77;
    int32_t maxi = 78;
    FAUX(extremes(NULL, 0, &mini, &maxi), "Sans aucune mesure, extremes rend false");
    EGAL(77, mini, "Sans aucune mesure, extremes ne touche pas à *mini");
    EGAL(78, maxi, "Sans aucune mesure, extremes ne touche pas à *maxi");
}

TEST(extremes_une_seule, "Une seule mesure") {
    int32_t mini = 0;
    int32_t maxi = 0;
    int32_t *t = exact((int32_t[]){-9}, 1);
    VRAI(extremes(t, 1, &mini, &maxi), "Avec une mesure, extremes rend true");
    EGAL(-9, mini, "Une mesure seule est la plus petite");
    EGAL(-9, maxi, "Une mesure seule est aussi la plus grande");
    free(t);
}

TEST(extremes_meme_signe, "Mesures toutes du même signe") {
    int32_t mini = 0;
    int32_t maxi = 0;
    int32_t *n = exact((int32_t[]){-5, -3, -8}, 3);
    extremes(n, 3, &mini, &maxi);
    EGAL(-8, mini, "La plus petite de mesures toutes négatives");
    EGAL(-3, maxi, "La plus grande de mesures toutes négatives");
    free(n);
    int32_t *p = exact((int32_t[]){5, 3, 8}, 3);
    extremes(p, 3, &mini, &maxi);
    EGAL(3, mini, "La plus petite de mesures toutes positives");
    EGAL(8, maxi, "La plus grande de mesures toutes positives");
    free(p);
}

TEST(extremes_aux_bords, "Valeurs les plus éloignées du type") {
    int32_t mini = 0;
    int32_t maxi = 0;
    int32_t *t = exact((int32_t[]){INT32_MAX, 0, INT32_MIN}, 3);
    extremes(t, 3, &mini, &maxi);
    EGAL(INT32_MIN, mini, "La plus petite peut être la dernière du tableau");
    EGAL(INT32_MAX, maxi, "La plus grande peut être la première du tableau");
    free(t);
}

TEST(inverser_petits, "Tableaux de zéro, une ou deux mesures") {
    inverser(NULL, 0);
    int32_t *un = exact((int32_t[]){6}, 1);
    inverser(un, 1);
    EGAL(6, un[0], "Une mesure seule reste à sa place");
    free(un);
    int32_t *deux = exact((int32_t[]){6, 7}, 2);
    int32_t attendu[] = {7, 6};
    inverser(deux, 2);
    EGAL_TABLEAU(attendu, deux, 2, "Deux mesures échangent leurs places");
    free(deux);
}

TEST(inverser_deux_fois, "Inverser deux fois") {
    int32_t *t = malloc(101 * sizeof *t);
    for (int32_t i = 0; i < 101; i++) t[i] = 3 * i - 50;
    inverser(t, 101);
    for (int32_t i = 0; i < 101; i++) EGAL(3 * (100 - i) - 50, t[i], "Chaque mesure passe à la place symétrique");
    inverser(t, 101);
    for (int32_t i = 0; i < 101; i++) EGAL(3 * i - 50, t[i], "Inverser deux fois redonne le tableau de départ");
    free(t);
}

TEST(deplacer_vers_la_fin, "Morceaux qui se chevauchent, vers la fin") {
    int32_t *t = exact((int32_t[]){1, 2, 3, 4, 5, 6}, 6);
    int32_t attendu[] = {1, 2, 1, 2, 3, 4};
    deplacer(t, 0, 2, 4);
    EGAL_TABLEAU(attendu, t, 6, "Les cases copiées gardent les valeurs d'avant l'appel, même quand les morceaux se chevauchent");
    free(t);
}

TEST(deplacer_vers_l_avant, "Morceaux qui se chevauchent, vers le début") {
    int32_t *t = exact((int32_t[]){1, 2, 3, 4, 5, 6, 7}, 7);
    int32_t attendu[] = {1, 4, 5, 6, 7, 6, 7};
    deplacer(t, 3, 1, 4);
    EGAL_TABLEAU(attendu, t, 7, "Les cases copiées gardent les valeurs d'avant l'appel, même quand les morceaux se chevauchent");
    free(t);
}

TEST(deplacer_rien, "Copie sans effet") {
    int32_t attendu[] = {4, 5, 6};
    int32_t *t = exact(attendu, 3);
    deplacer(t, 1, 1, 2);
    EGAL_TABLEAU(attendu, t, 3, "Copier un morceau sur lui-même ne change rien");
    deplacer(t, 3, 0, 0);
    deplacer(t, 0, 3, 0);
    EGAL_TABLEAU(attendu, t, 3, "Copier zéro case ne change rien");
    free(t);
    deplacer(NULL, 0, 0, 0);
}

TEST(deplacer_partout, "Toutes les copies possibles dans huit cases") {
    for (size_t source = 0; source <= 8; source++)
        for (size_t destination = 0; destination <= 8; destination++)
            for (size_t n = 0; source + n <= 8 && destination + n <= 8; n++) {
                int32_t attendu[8];
                int32_t *t = malloc(8 * sizeof *t);
                for (int32_t i = 0; i < 8; i++) attendu[i] = t[i] = 10 + i;
                for (size_t i = 0; i < n; i++) attendu[destination + i] = 10 + (int32_t)(source + i);
                deplacer(t, source, destination, n);
                EGAL_TABLEAU(attendu, t, 8, "Seules les cases de destination changent, avec les valeurs d'avant l'appel");
                free(t);
            }
}
