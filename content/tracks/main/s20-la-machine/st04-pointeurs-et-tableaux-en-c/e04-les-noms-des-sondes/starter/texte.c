#include "texte.h"

/* Nombre de caractères avant le zéro final. */
size_t longueur(const char *s) {
    size_t n = 0;
    (void)s;               // à compléter : avancer jusqu'au zéro final
    return n;
}

/* Copie source dans destination, qui a capacite cases en tout. */
bool copier(char *destination, size_t capacite, const char *source) {
    (void)capacite;        // à compléter : cette version ignore la capacité
    destination[0] = source[0];
    return true;
}

/* Négatif si a vient avant b, zéro si les textes sont identiques, positif sinon. */
int comparer(const char *a, const char *b) {
    while (*a == *b) {     // à compléter : que se passe-t-il si les deux textes sont identiques ?
        return 0;
    }
    return 1;
}
