#include <stdlib.h>
#include "epreuve.h"
#include "serie.h"

TEST(beaucoup, "Dix mille mesures") {
    struct serie s;
    serie_creer(&s);
    size_t capacite = 0;
    int agrandissements = 0;
    for (int32_t i = 0; i < 10000; i++) {
        VRAI(serie_ajouter(&s, 7 * i), "Un ajout réussit tant qu'il y a de la mémoire");
        VRAI(s.capacite >= s.taille, "La capacité est toujours au moins égale à la taille");
        if (s.capacite != capacite) {
            if (capacite > 0) EGAL(2 * capacite, s.capacite, "Une série pleine double sa capacité");
            capacite = s.capacite;
            agrandissements++;
        }
    }
    VRAI(agrandissements < 20, "Le bloc ne change pas de taille à chaque ajout");
    for (int32_t i = 0; i < 10000; i++) EGAL(7 * i, s.cases[i], "Agrandir le bloc garde toutes les mesures, dans l'ordre");
    serie_detruire(&s);
}

TEST(vider, "Vider une série") {
    struct serie s;
    serie_creer(&s);
    int32_t mesure = 55;
    FAUX(serie_retirer(&s, &mesure), "Une série vide n'a rien à retirer");
    for (int32_t i = 0; i < 5; i++) serie_ajouter(&s, i);
    for (int32_t i = 4; i >= 0; i--) {
        VRAI(serie_retirer(&s, &mesure), "Chaque mesure ajoutée peut être retirée");
        EGAL(i, mesure, "Les mesures sortent dans l'ordre inverse de leur arrivée");
    }
    mesure = 55;
    FAUX(serie_retirer(&s, &mesure), "Une série vidée n'a plus rien à retirer");
    EGAL(55, mesure, "Quand la série est vide, *mesure reste intact");
    EGAL(0, s.taille, "Quand la série est vide, la taille reste nulle");
    EGAL(8, s.capacite, "Retirer des mesures ne change pas la capacité");
    VRAI(serie_ajouter(&s, 3), "Une série vidée accepte de nouvelles mesures");
    EGAL(3, s.cases[0], "Après avoir vidé la série, on recommence à la première case");
    serie_detruire(&s);
}

TEST(reserver_moins, "Réserver moins que la capacité") {
    struct serie s;
    serie_creer(&s);
    for (int32_t i = 0; i < 6; i++) serie_ajouter(&s, i);
    VRAI(serie_reserver(&s, 3), "Réserver moins que la capacité réussit sans rien faire");
    VRAI(serie_reserver(&s, 8), "Réserver la capacité actuelle réussit sans rien faire");
    VRAI(serie_reserver(&s, 0), "Réserver zéro case réussit sans rien faire");
    EGAL(8, s.capacite, "serie_reserver ne rétrécit jamais le bloc");
    EGAL(6, s.taille, "serie_reserver ne change pas la taille");
    VRAI(serie_reserver(&s, 9), "Réserver une case de plus agrandit le bloc");
    EGAL(9, s.capacite, "serie_reserver donne exactement la capacité demandée");
    for (int32_t i = 0; i < 6; i++) EGAL(i, s.cases[i], "serie_reserver garde les mesures déjà rangées");
    s.cases[8] = 1;
    serie_detruire(&s);
}

TEST(reserver_vide, "Réserver sur une série vide") {
    struct serie s;
    serie_creer(&s);
    VRAI(serie_reserver(&s, 0), "Réserver zéro case sur une série vide réussit");
    EGAL(0, s.capacite, "Réserver zéro case laisse la capacité nulle");
    serie_reserver(&s, 3);
    for (int32_t i = 0; i < 4; i++) VRAI(serie_ajouter(&s, i), "Une série réservée accepte plus de mesures que prévu");
    EGAL(6, s.capacite, "Une série pleine double la capacité qu'elle avait");
    serie_detruire(&s);
}

TEST(reserver_impossible, "Demande que la mémoire ne peut pas satisfaire") {
    struct serie s;
    serie_creer(&s);
    for (int32_t i = 0; i < 4; i++) serie_ajouter(&s, 100 + i);
    int32_t *bloc = s.cases;
    size_t demandes[] = {100000000, SIZE_MAX, SIZE_MAX / 4, SIZE_MAX / 4 + 1, SIZE_MAX / 4 + 6, SIZE_MAX / 2 + 5};
    for (size_t i = 0; i < 6; i++) {
        FAUX(serie_reserver(&s, demandes[i]), "Une demande impossible à satisfaire rend false");
        EGAL(4, s.capacite, "Après un échec, la capacité est celle d'avant");
        EGAL(4, s.taille, "Après un échec, la taille est celle d'avant");
        VRAI(s.cases == bloc, "Après un échec, la série garde son bloc");
        for (int32_t k = 0; k < 4; k++) EGAL(100 + k, s.cases[k], "Après un échec, les mesures sont toujours là");
    }
    serie_detruire(&s);
}

TEST(ajouter_impossible, "Ajout sans mémoire disponible") {
    struct serie s;
    serie_creer(&s);
    VRAI(serie_reserver(&s, 40000000), "Une grande demande qui tient en mémoire réussit");
    s.cases[0] = 5;
    s.taille = s.capacite;
    FAUX(serie_ajouter(&s, 1), "Quand le bloc ne peut pas grandir, serie_ajouter rend false");
    EGAL(40000000, s.taille, "Un ajout refusé ne change pas la taille");
    EGAL(40000000, s.capacite, "Un ajout refusé ne change pas la capacité");
    EGAL(5, s.cases[0], "Un ajout refusé garde les mesures");
    serie_detruire(&s);
}

TEST(detruire_vide, "Détruire une série vide, puis s'en resservir") {
    struct serie s;
    serie_creer(&s);
    serie_detruire(&s);
    serie_ajouter(&s, 1);
    serie_detruire(&s);
    serie_detruire(&s);
    EGAL(0, s.capacite, "Une série détruite n'a plus aucune capacité");
    VRAI(serie_ajouter(&s, 2), "Une série détruite peut resservir");
    EGAL(1, s.taille, "Une série détruite repart de zéro");
    serie_detruire(&s);
}

TEST(deux_series, "Deux séries à la fois") {
    struct serie a;
    struct serie b;
    serie_creer(&a);
    serie_creer(&b);
    for (int32_t i = 0; i < 50; i++) {
        serie_ajouter(&a, i);
        serie_ajouter(&b, -i);
    }
    serie_detruire(&a);
    for (int32_t i = 0; i < 50; i++) EGAL(-i, b.cases[i], "Chaque série a son propre bloc");
    serie_detruire(&b);
}
