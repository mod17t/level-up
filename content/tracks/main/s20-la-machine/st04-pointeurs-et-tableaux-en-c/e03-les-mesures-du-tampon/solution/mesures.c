#include "mesures.h"

bool extremes(const int32_t *t, size_t n, int32_t *mini, int32_t *maxi) {
    if (n == 0) return false;
    int32_t bas = t[0];
    int32_t haut = t[0];
    for (size_t i = 1; i < n; i++) {
        if (t[i] < bas) bas = t[i];
        if (t[i] > haut) haut = t[i];
    }
    *mini = bas;
    *maxi = haut;
    return true;
}

void inverser(int32_t *t, size_t n) {
    for (size_t i = 0; i < n / 2; i++) {
        int32_t garde = t[i];
        t[i] = t[n - 1 - i];
        t[n - 1 - i] = garde;
    }
}

void deplacer(int32_t *t, size_t source, size_t destination, size_t n) {
    if (destination < source) {
        for (size_t i = 0; i < n; i++) t[destination + i] = t[source + i];
    } else {
        for (size_t i = n; i > 0; i--) t[destination + i - 1] = t[source + i - 1];
    }
}
