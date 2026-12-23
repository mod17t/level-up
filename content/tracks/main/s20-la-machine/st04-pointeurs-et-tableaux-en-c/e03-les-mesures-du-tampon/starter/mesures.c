#include "mesures.h"

/* Range la plus petite et la plus grande des n mesures dans *mini et *maxi. */
bool extremes(const int32_t *t, size_t n, int32_t *mini, int32_t *maxi) {
    (void)n;               // ces lignes évitent un avertissement de gcc : retire-les
    (void)maxi;
    *mini = t[0];
    return true;
}

/* Remet les n mesures dans l'ordre inverse, sans second tableau. */
void inverser(int32_t *t, size_t n) {
    for (size_t i = 0; i < n; i++) {
        int32_t garde = t[i];
        t[i] = garde;      // à compléter : avec quelle case échanger, et jusqu'où ?
    }
}

/* Copie n cases de l'indice source vers l'indice destination ; les deux morceaux peuvent se chevaucher. */
void deplacer(int32_t *t, size_t source, size_t destination, size_t n) {
    (void)t;
    (void)source;
    (void)destination;
    (void)n;
}
