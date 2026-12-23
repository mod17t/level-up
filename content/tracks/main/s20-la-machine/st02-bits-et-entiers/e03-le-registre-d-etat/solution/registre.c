#include "registre.h"

/* Les « largeur » bits du bas à 1, les autres à 0. */
uint32_t masque(unsigned largeur) {
    if (largeur == 32) {
        return UINT32_MAX;
    }
    return (1u << largeur) - 1;
}

/* Le champ, lu comme un entier non signé. */
uint32_t lire_champ(uint32_t registre, unsigned debut, unsigned largeur) {
    return (registre >> debut) & masque(largeur);
}

/* Le champ, lu comme un entier signé en complément à deux. */
int32_t lire_champ_signe(uint32_t registre, unsigned debut, unsigned largeur) {
    uint32_t champ = lire_champ(registre, debut, largeur);
    uint32_t bit_de_signe = 1u << (largeur - 1);
    if ((champ & bit_de_signe) != 0) {
        champ = champ | ~masque(largeur);
    }
    return (int32_t) champ;
}

/* Le registre, avec « valeur » rangée dans le champ. */
uint32_t ecrire_champ(uint32_t registre, unsigned debut, unsigned largeur, uint32_t valeur) {
    uint32_t place = masque(largeur) << debut;
    uint32_t bits = (valeur & masque(largeur)) << debut;
    return (registre & ~place) | bits;
}
