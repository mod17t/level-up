#include "saturation.h"

/* Un résultat de 64 bits ramené dans les bornes d'un int32_t. */
static int32_t saturer(int64_t exact) {
    if (exact > INT32_MAX) {
        return INT32_MAX;
    }
    if (exact < INT32_MIN) {
        return INT32_MIN;
    }
    return (int32_t) exact;
}

int32_t ajouter(int32_t a, int32_t b) {
    return saturer((int64_t) a + b);
}

int32_t soustraire(int32_t a, int32_t b) {
    return saturer((int64_t) a - b);
}

int32_t multiplier(int32_t a, int32_t b) {
    return saturer((int64_t) a * b);
}

int32_t moyenne(int32_t a, int32_t b) {
    return (int32_t) (((int64_t) a + b) / 2);
}

int64_t cumuler(int64_t total, int64_t mesure) {
    if (mesure > 0 && total > INT64_MAX - mesure) {
        return INT64_MAX;
    }
    if (mesure < 0 && total < INT64_MIN - mesure) {
        return INT64_MIN;
    }
    return total + mesure;
}
