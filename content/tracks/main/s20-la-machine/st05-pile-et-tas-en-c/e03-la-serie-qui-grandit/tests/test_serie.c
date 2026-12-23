#include "epreuve.h"
#include "serie.h"

TEST(trois_ajouts, "Trois mesures ajoutées") {
    struct serie s;
    serie_creer(&s);
    int32_t attendu[] = {12, -7, 30};
    for (int i = 0; i < 3; i++) VRAI(serie_ajouter(&s, attendu[i]), "serie_ajouter rend true");
    EGAL(3, s.taille, "taille après trois ajouts");
    EGAL(4, s.capacite, "capacité après trois ajouts");
    EGAL_TABLEAU(attendu, s.cases, 3, "les trois premières cases");
    serie_detruire(&s);
}

TEST(cinquieme, "Le cinquième ajout agrandit le bloc") {
    struct serie s;
    serie_creer(&s);
    int32_t attendu[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; i++) serie_ajouter(&s, attendu[i]);
    EGAL(8, s.capacite, "capacité après cinq ajouts");
    EGAL_TABLEAU(attendu, s.cases, 5, "les cinq premières cases");
    serie_detruire(&s);
}

TEST(retirer, "Retirer rend la dernière mesure") {
    struct serie s;
    serie_creer(&s);
    serie_ajouter(&s, 8);
    serie_ajouter(&s, 9);
    int32_t mesure = 0;
    VRAI(serie_retirer(&s, &mesure), "serie_retirer rend true quand il reste une mesure");
    EGAL(9, mesure, "mesure retirée de {8, 9}");
    EGAL(1, s.taille, "taille après le retrait");
    serie_detruire(&s);
}

TEST(reserver, "Réserver de la place d'avance") {
    struct serie s;
    serie_creer(&s);
    VRAI(serie_reserver(&s, 10), "serie_reserver(&s, 10) rend true");
    EGAL(10, s.capacite, "capacité après serie_reserver(&s, 10)");
    EGAL(0, s.taille, "taille après serie_reserver(&s, 10)");
    serie_detruire(&s);
}

TEST(detruire, "Une série détruite redevient vide") {
    struct serie s;
    serie_creer(&s);
    serie_ajouter(&s, 1);
    serie_detruire(&s);
    EGAL(0, s.taille, "taille après serie_detruire");
    EGAL(0, s.capacite, "capacité après serie_detruire");
    VRAI(s.cases == NULL, "cases vaut NULL après serie_detruire");
}
