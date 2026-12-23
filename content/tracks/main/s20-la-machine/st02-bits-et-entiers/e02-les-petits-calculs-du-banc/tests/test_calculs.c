#include "calculs.h"
#include "epreuve.h"

TEST(borner_exemple, "borner : la fonction donnée en exemple") {
    EGAL(0, borner(-5, 0, 100), "borner(-5, 0, 100)");
    EGAL(42, borner(42, 0, 100), "borner(42, 0, 100)");
    EGAL(100, borner(250, 0, 100), "borner(250, 0, 100)");
}

TEST(boites, "Les boîtes nécessaires") {
    EGAL(3, boites_necessaires(23, 10), "boites_necessaires(23, 10)");
    EGAL(2, boites_necessaires(20, 10), "boites_necessaires(20, 10)");
}

TEST(controle, "Les plaquettes à contrôler") {
    VRAI(a_controler(15), "La plaquette 15 est un multiple de 5");
    FAUX(a_controler(7), "La plaquette 7 n'est pas un multiple de 5");
    FAUX(a_controler(50), "La plaquette 50 est contrôlée ailleurs");
}

TEST(chiffres, "Le nombre de chiffres") {
    EGAL(4, nombre_de_chiffres(4096), "nombre_de_chiffres(4096)");
    EGAL(1, nombre_de_chiffres(7), "nombre_de_chiffres(7)");
}

TEST(multiples, "La somme des multiples") {
    EGAL(30, somme_des_multiples(3, 12), "somme_des_multiples(3, 12)");
    EGAL(12, somme_des_multiples(4, 10), "somme_des_multiples(4, 10)");
}
