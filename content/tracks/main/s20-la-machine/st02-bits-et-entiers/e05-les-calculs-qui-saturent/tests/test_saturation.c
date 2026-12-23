#include "epreuve.h"
#include "saturation.h"

TEST(addition, "Ajouter") {
    EGAL(5, ajouter(2, 3), "ajouter(2, 3)");
    EGAL(INT32_MAX, ajouter(INT32_MAX, 1), "ajouter(INT32_MAX, 1)");
    EGAL(INT32_MIN, ajouter(INT32_MIN, -1), "ajouter(INT32_MIN, -1)");
}

TEST(soustraction, "Soustraire") {
    EGAL(-1, soustraire(2, 3), "soustraire(2, 3)");
    EGAL(INT32_MIN, soustraire(INT32_MIN, 1), "soustraire(INT32_MIN, 1)");
}

TEST(multiplication, "Multiplier") {
    EGAL(-42, multiplier(6, -7), "multiplier(6, -7)");
    EGAL(INT32_MAX, multiplier(100000, 100000), "multiplier(100000, 100000)");
    EGAL(INT32_MIN, multiplier(100000, -100000), "multiplier(100000, -100000)");
}

TEST(moyennes, "La moyenne") {
    EGAL(3, moyenne(3, 4), "moyenne(3, 4)");
    EGAL(-3, moyenne(-3, -4), "moyenne(-3, -4)");
    EGAL(INT32_MAX, moyenne(INT32_MAX, INT32_MAX), "moyenne(INT32_MAX, INT32_MAX)");
}

TEST(cumul, "Le cumul de 64 bits") {
    EGAL((int64_t) 7, cumuler(10, -3), "cumuler(10, -3)");
    EGAL(INT64_MAX, cumuler(INT64_MAX, 1), "cumuler(INT64_MAX, 1)");
}
