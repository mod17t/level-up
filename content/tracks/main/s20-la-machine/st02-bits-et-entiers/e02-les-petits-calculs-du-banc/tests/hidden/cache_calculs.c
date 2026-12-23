#include "calculs.h"
#include "epreuve.h"

TEST(boites_limites, "Les boîtes : vides, pleines, presque pleines") {
    EGAL(0, boites_necessaires(0, 25), "Sans puce, aucune boîte n'est nécessaire");
    EGAL(1, boites_necessaires(1, 25), "Une boîte presque vide compte pour une boîte");
    EGAL(40000, boites_necessaires(1000000, 25), "Quand tout tombe juste, il n'y a pas de boîte en trop");
    EGAL(1000000, boites_necessaires(1000000, 1), "Avec une puce par boîte, il faut autant de boîtes que de puces");
}

TEST(controle_limites, "Le contrôle : un multiple de 50 n'y passe jamais") {
    int a_voir = 0;
    for (int numero = 1; numero <= 1000; numero++) {
        if (a_controler(numero)) {
            a_voir++;
            EGAL(0, numero % 5, "Seuls les multiples de 5 passent au contrôle");
        }
        if (numero % 50 == 0) FAUX(a_controler(numero), "Les multiples de 50 sont contrôlés ailleurs");
    }
    EGAL(180, a_voir, "Le nombre de plaquettes contrôlées sur mille n'est pas le bon");
}

TEST(chiffres_limites, "Les chiffres : zéro, les puissances de dix, le plus grand nombre") {
    EGAL(1, nombre_de_chiffres(0), "Le nombre zéro s'écrit avec un chiffre");
    EGAL(1, nombre_de_chiffres(9), "Juste avant une puissance de dix, le compte est faux");
    EGAL(2, nombre_de_chiffres(10), "Une puissance de dix a un chiffre de plus que le nombre d'avant");
    EGAL(10, nombre_de_chiffres(UINT32_MAX), "Le plus grand uint32_t est mal compté");
}

TEST(multiples_limites, "Les multiples : la limite comprise, et le pas trop grand") {
    EGAL(0, somme_des_multiples(8, 7), "Quand le pas dépasse la limite, il n'y a rien à additionner");
    EGAL(0, somme_des_multiples(1, 0), "Quand la limite est nulle, il n'y a rien à additionner");
    EGAL(100, somme_des_multiples(100, 100), "Une limite qui est un multiple compte dans la somme");
    EGAL(50005000, somme_des_multiples(1, 10000), "La somme d'une longue suite de multiples est fausse");
}
