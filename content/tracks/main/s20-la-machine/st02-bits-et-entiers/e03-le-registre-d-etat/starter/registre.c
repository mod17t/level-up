#include "registre.h"

/* Les « largeur » bits du bas à 1, les autres à 0. */
uint32_t masque(unsigned largeur) {
    // À compléter : cette ligne est juste pour 8 bits seulement.
    (void) largeur;
    return 0xFF;
}

/* Le champ, lu comme un entier non signé. */
uint32_t lire_champ(uint32_t registre, unsigned debut, unsigned largeur) {
    // À compléter : il manque une étape.
    (void) debut;
    return registre & masque(largeur);
}

/* Le champ, lu comme un entier signé en complément à deux. */
int32_t lire_champ_signe(uint32_t registre, unsigned debut, unsigned largeur) {
    uint32_t champ = lire_champ(registre, debut, largeur);
    // À compléter : un champ négatif doit rester négatif sur 32 bits.
    return (int32_t) champ;
}

/* Le registre, avec « valeur » rangée dans le champ. */
uint32_t ecrire_champ(uint32_t registre, unsigned debut, unsigned largeur, uint32_t valeur) {
    // À compléter.
    (void) debut;
    (void) largeur;
    (void) valeur;
    return registre;
}
