#ifndef CALCULS_H
#define CALCULS_H

#include <stdbool.h>
#include <stdint.h>

int borner(int valeur, int mini, int maxi);
int boites_necessaires(int puces, int par_boite);
bool a_controler(int numero);
int nombre_de_chiffres(uint32_t n);
int somme_des_multiples(int pas, int limite);

#endif
