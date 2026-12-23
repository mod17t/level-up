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
    // À compléter : que faire des puces qui restent ?
    return pleines;
}

bool a_controler(int numero) {
    // À compléter. « (void) numero; » évite un avertissement tant que le paramètre ne sert pas : retire cette ligne.
    (void) numero;
    return false;
}

int nombre_de_chiffres(uint32_t n) {
    int chiffres = 1;
    // À compléter : une boucle while.
    (void) n;
    return chiffres;
}

int somme_des_multiples(int pas, int limite) {
    int somme = 0;
    // À compléter : une boucle for.
    (void) pas;
    (void) limite;
    return somme;
}
