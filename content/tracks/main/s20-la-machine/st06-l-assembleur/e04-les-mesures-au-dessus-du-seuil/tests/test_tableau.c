#include "epreuve.h"

int64_t somme_mesures(const int32_t *t, size_t n);
size_t compter_au_dessus(const int32_t *t, size_t n, int32_t seuil);

TEST(somme_simple, "Somme de quatre mesures") {
    static const int32_t t[] = {3, 10, 7, 20};
    EGAL(40, APPEL(somme_mesures, (long)t, 4), "somme de {3, 10, 7, 20}");
    EGAL(13, APPEL(somme_mesures, (long)t, 2), "somme des deux premières cases de {3, 10, 7, 20}");
}

TEST(somme_negative, "Somme avec des mesures négatives") {
    static const int32_t t[] = {5, -8, -1};
    EGAL(-4, APPEL(somme_mesures, (long)t, 3), "somme de {5, -8, -1}");
}

TEST(compter_simple, "Compter les mesures au-dessus de 7") {
    static const int32_t t[] = {3, 10, 7, 20};
    EGAL(2, APPEL(compter_au_dessus, (long)t, 4, 7), "{3, 10, 7, 20}, seuil 7");
}
