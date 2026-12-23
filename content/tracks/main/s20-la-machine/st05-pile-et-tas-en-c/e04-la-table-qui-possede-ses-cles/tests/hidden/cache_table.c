#include <stdio.h>
#include "epreuve.h"
#include "table.h"
#include "tests/surveillance.h"

#define CREER(t, cases)                                                       \
    struct table *t = table_creer(cases);                                     \
    VRAI(t != NULL, "table_creer rend une table quand la mémoire suffit")

TEST(collisions, "Toutes les clés dans la même case") {
    CREER(t, 1);
    const char *cles[] = {"a", "b", "c", "d", "e"};
    for (int i = 0; i < 5; i++) table_mettre(t, cles[i], i);
    int32_t valeur = 0;
    for (int i = 0; i < 5; i++) {
        VRAI(table_lire(t, cles[i], &valeur), "Des clés qui partagent une case restent toutes accessibles");
        EGAL(i, valeur, "Des clés qui partagent une case gardent chacune leur valeur");
    }
    const char *ordre[] = {"c", "a", "e"};
    for (int i = 0; i < 3; i++) {
        VRAI(table_retirer(t, ordre[i]), "Une clé se retire où qu'elle soit dans sa liste");
        FAUX(table_lire(t, ordre[i], &valeur), "Une clé retirée ne se trouve plus");
        EGAL((size_t)(4 - i), table_taille(t), "Chaque retrait diminue la taille de un");
    }
    VRAI(table_lire(t, "b", &valeur) && valeur == 1, "Retirer une clé laisse ses voisines en place");
    VRAI(table_lire(t, "d", &valeur) && valeur == 3, "Retirer une clé laisse ses voisines en place");
    table_mettre(t, "c", 50);
    VRAI(table_lire(t, "c", &valeur) && valeur == 50, "Une clé retirée peut revenir");
    table_detruire(t);
}

TEST(cles_liberees, "Clés rendues par l'appelant") {
    CREER(t, 4);
    for (int i = 0; i < 20; i++) {
        size_t octets = (size_t)snprintf(NULL, 0, "sonde-%d", i) + 1;
        char *cle = malloc(octets);
        snprintf(cle, octets, "sonde-%d", i);
        table_mettre(t, cle, i);
        free(cle);
    }
    for (int i = 0; i < 20; i++) {
        char cle[20];
        snprintf(cle, sizeof cle, "sonde-%d", i);
        int32_t valeur = -1;
        VRAI(table_lire(t, cle, &valeur), "La table garde ses propres copies des clés");
        EGAL(i, valeur, "Chaque copie de clé garde sa valeur");
    }
    table_detruire(t);
}

TEST(cle_vide, "La clé vide") {
    CREER(t, 4);
    int32_t valeur = 0;
    FAUX(table_lire(t, "", &valeur), "La clé vide est absente tant qu'on ne l'a pas rangée");
    VRAI(table_mettre(t, "", 6), "Le texte vide est une clé comme une autre");
    VRAI(table_lire(t, "", &valeur) && valeur == 6, "Le texte vide est une clé comme une autre");
    table_detruire(t);
}

TEST(beaucoup, "Mille clés dans peu de cases") {
    CREER(t, 16);
    char cle[20];
    for (int i = 0; i < 1000; i++) {
        snprintf(cle, sizeof cle, "k%d", i);
        table_mettre(t, cle, 2 * i);
    }
    EGAL(1000, table_taille(t), "La table accepte plus de clés que de cases");
    for (int i = 0; i < 1000; i += 2) {
        snprintf(cle, sizeof cle, "k%d", i);
        VRAI(table_retirer(t, cle), "Toute clé rangée peut être retirée");
    }
    EGAL(500, table_taille(t), "La taille suit les retraits");
    for (int i = 0; i < 1000; i++) {
        snprintf(cle, sizeof cle, "k%d", i);
        int32_t valeur = -1;
        bool la = table_lire(t, cle, &valeur);
        VRAI(la == (i % 2 == 1), "Seules les clés retirées disparaissent");
        if (la) EGAL(2 * i, valeur, "Les clés restantes gardent leur valeur");
    }
    table_detruire(t);
}

TEST(detruire_rien, "Détruire NULL ou une table vide") {
    table_detruire(NULL);
    CREER(t, 3);
    table_detruire(t);
}

TEST(panne_creation, "Création sans mémoire") {
    for (long n = 1; n <= 8; n++) {
        panne_a_la_demande(n);
        struct table *t = table_creer(5);
        panne_a_la_demande(0);
        if (n == 1) VRAI(t == NULL, "Sans mémoire, table_creer rend NULL");
        if (t) {
            VRAI(table_mettre(t, "x", 1), "Une table créée est utilisable");
            table_detruire(t);
        }
    }
}

TEST(panne_ajout, "Ajout sans mémoire") {
    for (long n = 1; n <= 8; n++) {
        CREER(t, 2);
        table_mettre(t, "a", 1);
        panne_a_la_demande(n);
        bool range = table_mettre(t, "nouvelle", 2);
        panne_a_la_demande(0);
        if (n == 1) FAUX(range, "Sans mémoire, une nouvelle clé est refusée");
        int32_t valeur = 0;
        VRAI(table_lire(t, "nouvelle", &valeur) == range, "Une clé refusée n'est pas dans la table, une clé acceptée y est");
        EGAL(range ? 2 : 1, table_taille(t), "Une clé refusée ne compte pas dans la taille");
        VRAI(table_lire(t, "a", &valeur) && valeur == 1, "Un ajout refusé laisse les autres clés en place");
        VRAI(table_mettre(t, "nouvelle", 3), "Après un refus, un nouvel essai réussit quand la mémoire revient");
        table_detruire(t);
    }
}

TEST(panne_remplacement, "Remplacement sans mémoire") {
    CREER(t, 2);
    table_mettre(t, "a", 1);
    panne_totale();
    VRAI(table_mettre(t, "a", 5), "Remplacer une valeur réussit même sans mémoire disponible");
    int32_t valeur = 0;
    VRAI(table_lire(t, "a", &valeur), "Lire ne demande pas de mémoire");
    VRAI(table_retirer(t, "a"), "Retirer ne demande pas de mémoire");
    panne_a_la_demande(0);
    EGAL(5, valeur, "Remplacer une valeur réussit même sans mémoire disponible");
    table_detruire(t);
}

TEST(deux_tables, "Deux tables à la fois") {
    CREER(a, 3);
    CREER(b, 3);
    table_mettre(a, "x", 1);
    table_mettre(b, "x", 2);
    table_detruire(a);
    int32_t valeur = 0;
    VRAI(table_lire(b, "x", &valeur) && valeur == 2, "Chaque table a ses propres maillons");
    EGAL(1, table_taille(b), "Chaque table a sa propre taille");
    table_detruire(b);
}
