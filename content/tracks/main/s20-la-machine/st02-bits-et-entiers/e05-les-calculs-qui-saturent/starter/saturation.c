#include "saturation.h"

int32_t ajouter(int32_t a, int32_t b) {
    return a + b;
}

int32_t soustraire(int32_t a, int32_t b) {
    return a - b;
}

int32_t multiplier(int32_t a, int32_t b) {
    return a * b;
}

int32_t moyenne(int32_t a, int32_t b) {
    return (a + b) / 2;
}

int64_t cumuler(int64_t total, int64_t mesure) {
    return total + mesure;
}
