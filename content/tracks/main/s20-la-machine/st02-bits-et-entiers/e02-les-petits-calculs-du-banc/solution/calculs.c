#include "calculs.h"

/* Exemple complet : ramène valeur entre mini et maxi. */
int borner(int valeur, int mini, int maxi) {
    if (valeur < mini) {
        return mini;
    }
    if (valeur > maxi) {
        return maxi;
    }
    return valeur;
}

int boites_necessaires(int puces, int par_boite) {
    int pleines = puces / par_boite;
    if (puces % par_boite > 0) {
        return pleines + 1;
    }
    return pleines;
}

bool a_controler(int numero) {
    return numero % 5 == 0 && numero % 50 != 0;
}

int nombre_de_chiffres(uint32_t n) {
    int chiffres = 1;
    while (n >= 10) {
        n = n / 10;
        chiffres++;
    }
    return chiffres;
}

int somme_des_multiples(int pas, int limite) {
    int somme = 0;
    for (int multiple = pas; multiple <= limite; multiple += pas) {
        somme += multiple;
    }
    return somme;
}
