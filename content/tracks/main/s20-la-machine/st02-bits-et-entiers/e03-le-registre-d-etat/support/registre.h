#ifndef REGISTRE_H
#define REGISTRE_H

#include <stdint.h>

uint32_t masque(unsigned largeur);
uint32_t lire_champ(uint32_t registre, unsigned debut, unsigned largeur);
int32_t lire_champ_signe(uint32_t registre, unsigned debut, unsigned largeur);
uint32_t ecrire_champ(uint32_t registre, unsigned debut, unsigned largeur, uint32_t valeur);

#endif
