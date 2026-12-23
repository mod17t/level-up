#include "texte.h"

size_t longueur(const char *s) {
    size_t n = 0;
    while (s[n] != '\0') n++;
    return n;
}

bool copier(char *destination, size_t capacite, const char *source) {
    if (capacite == 0) return false;
    size_t i = 0;
    while (i + 1 < capacite && source[i] != '\0') {
        destination[i] = source[i];
        i++;
    }
    destination[i] = '\0';
    return source[i] == '\0';
}

int comparer(const char *a, const char *b) {
    while (*a != '\0' && *a == *b) {
        a++;
        b++;
    }
    return (unsigned char)*a - (unsigned char)*b;
}
