#include <math.h>

#include "comparer.h"
#include "epreuve.h"

TEST(nan_reconnu, "Reconnaître NaN") {
    VRAI(est_nan(NAN), "est_nan(NAN)");
    FAUX(est_nan(3.3), "est_nan(3.3)");
}

TEST(plage, "La plage") {
    VRAI(dans_la_plage(3.3, 3.0, 3.6), "3,3 est entre 3,0 et 3,6");
    FAUX(dans_la_plage(3.7, 3.0, 3.6), "3,7 n'est pas entre 3,0 et 3,6");
    FAUX(dans_la_plage(NAN, 3.0, 3.6), "NaN n'est pas entre 3,0 et 3,6");
}

TEST(exemples, "Les exemples de l'énoncé") {
    VRAI(proches(200.0, 201.0, 0.001, 0.01), "proches(200, 201, 0.001, 0.01)");
    VRAI(proches(0.0001, 0.0005, 0.001, 0.01), "proches(0.0001, 0.0005, 0.001, 0.01)");
    FAUX(proches(200.0, 210.0, 0.001, 0.01), "proches(200, 210, 0.001, 0.01)");
    VRAI(proches(0.1 + 0.2, 0.3, 0.0, 1e-9), "proches(0.1 + 0.2, 0.3, 0, 1e-9)");
}

TEST(compte, "Compter les mesures proches") {
    double mesures[] = {3.3, 3.31, 3.5, 3.29, 2.0};
    EGAL(3, compter_proches(mesures, 5, 3.3, 0.02, 0.0), "{3.3, 3.31, 3.5, 3.29, 2.0} autour de 3.3, à 0.02 près");
}
