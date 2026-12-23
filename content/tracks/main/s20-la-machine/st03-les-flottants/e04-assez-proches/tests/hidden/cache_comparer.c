#include <math.h>
#include <stdlib.h>

#include "comparer.h"
#include "epreuve.h"

TEST(nan_limites, "Reconnaître NaN : ni les infinis, ni zéro") {
    FAUX(est_nan(INFINITY), "Un infini n'est pas un NaN");
    FAUX(est_nan(-INFINITY), "Un infini n'est pas un NaN");
    FAUX(est_nan(0.0), "Le nombre zéro n'est pas un NaN");
    VRAI(est_nan(INFINITY - INFINITY), "Un NaN obtenu par un calcul doit être reconnu");
}

TEST(plage_limites, "La plage : les bornes comprises, les infinis") {
    VRAI(dans_la_plage(3.0, 3.0, 3.6), "La borne du bas fait partie de la plage");
    VRAI(dans_la_plage(3.6, 3.0, 3.6), "La borne du haut fait partie de la plage");
    FAUX(dans_la_plage(-INFINITY, 3.0, 3.6), "Un infini n'est pas dans une plage finie");
    VRAI(dans_la_plage(5.0, 0.0, INFINITY), "Une plage peut aller jusqu'à l'infini");
}

TEST(proches_signes, "Proches : les négatifs et l'ordre des arguments") {
    VRAI(proches(-1000.0, -1000.5, 0.0, 0.001), "La tolérance relative vaut aussi pour deux nombres négatifs");
    FAUX(proches(-1000.0, 1000.0, 0.001, 0.001), "Deux nombres opposés ne sont pas proches");
    VRAI(proches(100.0, 110.0, 0.0, 0.095), "La part se calcule sur le plus grand des deux nombres");
    VRAI(proches(110.0, 100.0, 0.0, 0.095), "Échanger les deux nombres ne doit rien changer");
}

TEST(proches_limites, "Proches : une seule condition suffit, l'égalité comprise") {
    VRAI(proches(7.0, 7.0, 0.0, 0.0), "Un nombre est proche de lui-même, même sans tolérance");
    VRAI(proches(1.0, 1.5, 0.5, 0.0), "Un écart égal à la tolérance absolue est accepté");
    FAUX(proches(1.0, 1.5, 0.25, 0.25), "Les deux tolérances ne s'additionnent pas");
    FAUX(proches(0.0, 1e-7, 0.0, 0.01), "Près de zéro, la tolérance relative ne suffit pas");
    VRAI(proches(1e300, 1.0000001e300, 0.0, 1e-6), "De très grands nombres voisins sont proches");
}

TEST(proches_speciaux, "Proches : les infinis et NaN") {
    VRAI(proches(INFINITY, INFINITY, 0.001, 0.01), "Un infini est proche du même infini");
    VRAI(proches(-INFINITY, -INFINITY, 0.0, 0.0), "Un infini est proche du même infini");
    FAUX(proches(INFINITY, 5.0, 0.001, 0.01), "Un infini n'est pas proche d'un nombre fini");
    FAUX(proches(5.0, -INFINITY, 0.001, 0.01), "Un infini n'est pas proche d'un nombre fini");
    FAUX(proches(INFINITY, -INFINITY, 0.001, 0.01), "Les deux infinis ne sont pas proches l'un de l'autre");
    FAUX(proches(NAN, 5.0, 1e6, 1.0), "NaN n'est proche d'aucun nombre");
    FAUX(proches(NAN, NAN, 1e6, 1.0), "NaN n'est proche de rien, pas même de NaN");
}

TEST(compte_limites, "Compter : tableau vide, mesures absentes, pas une case de trop") {
    double *t = malloc(4 * sizeof *t);
    t[0] = NAN;
    t[1] = 5.0;
    t[2] = INFINITY;
    t[3] = 5.0;
    EGAL(2, compter_proches(t, 4, 5.0, 0.0, 0.0), "Seules les mesures proches de la cible comptent");
    EGAL(0, compter_proches(t + 4, 0, 5.0, 1.0, 1.0), "Un tableau vide ne contient aucune mesure proche");
    EGAL(1, compter_proches(t, 2, 5.0, 0.0, 0.01), "Seules les n premières cases sont à lire");
    free(t);
}
