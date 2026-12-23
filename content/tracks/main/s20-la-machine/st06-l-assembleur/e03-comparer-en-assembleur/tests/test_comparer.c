#include "epreuve.h"

int64_t maximum(int64_t a, int64_t b);
int64_t absolue(int64_t x);
uint32_t maximum_naturels(uint32_t a, uint32_t b);

TEST(maximum_simple, "Le plus grand de deux nombres signés") {
    EGAL(9, APPEL(maximum, 9, 4), "maximum(9, 4)");
    EGAL(9, APPEL(maximum, 4, 9), "maximum(4, 9)");
    EGAL(3, APPEL(maximum, -8, 3), "maximum(-8, 3)");
}

TEST(absolue_simple, "La valeur absolue") {
    EGAL(7, APPEL(absolue, 7), "absolue(7)");
    EGAL(7, APPEL(absolue, -7), "absolue(-7)");
}

TEST(naturels_simple, "Le plus grand de deux nombres non signés") {
    EGAL(9u, (uint32_t)APPEL(maximum_naturels, 9, 4), "maximum_naturels(9, 4)");
    EGAL(9u, (uint32_t)APPEL(maximum_naturels, 4, 9), "maximum_naturels(4, 9)");
}
