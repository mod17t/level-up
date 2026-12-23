#include "epreuve.h"
#include "table.h"

TEST(mettre_et_lire, "Ranger deux sondes, puis les relire") {
    struct table *t = table_creer(8);
    VRAI(t != NULL, "table_creer(8) rend une table");
    VRAI(table_mettre(t, "U12", 1200), "table_mettre rend true pour une nouvelle clé");
    VRAI(table_mettre(t, "R3", -40), "table_mettre rend true pour une nouvelle clé");
    int32_t valeur = 0;
    VRAI(table_lire(t, "U12", &valeur), "la clé \"U12\" est trouvée");
    EGAL(1200, valeur, "valeur de \"U12\"");
    VRAI(table_lire(t, "R3", &valeur), "la clé \"R3\" est trouvée");
    EGAL(-40, valeur, "valeur de \"R3\"");
    EGAL(2, table_taille(t), "nombre de clés");
    table_detruire(t);
}

TEST(absente, "Une clé absente") {
    struct table *t = table_creer(8);
    VRAI(t != NULL, "table_creer(8) rend une table");
    table_mettre(t, "U12", 1200);
    int32_t valeur = 77;
    FAUX(table_lire(t, "U1", &valeur), "la clé \"U1\" n'est pas dans la table");
    EGAL(77, valeur, "*valeur reste intact pour une clé absente");
    table_detruire(t);
}

TEST(remplacer, "Remplacer la valeur d'une clé") {
    struct table *t = table_creer(8);
    VRAI(t != NULL, "table_creer(8) rend une table");
    table_mettre(t, "U12", 1200);
    VRAI(table_mettre(t, "U12", 900), "remplacer une valeur rend true");
    int32_t valeur = 0;
    table_lire(t, "U12", &valeur);
    EGAL(900, valeur, "nouvelle valeur de \"U12\"");
    EGAL(1, table_taille(t), "une clé remplacée ne compte qu'une fois");
    table_detruire(t);
}

TEST(retirer, "Retirer une clé") {
    struct table *t = table_creer(8);
    VRAI(t != NULL, "table_creer(8) rend une table");
    table_mettre(t, "U12", 1200);
    VRAI(table_retirer(t, "U12"), "retirer une clé présente rend true");
    FAUX(table_retirer(t, "U12"), "retirer une clé absente rend false");
    int32_t valeur = 0;
    FAUX(table_lire(t, "U12", &valeur), "une clé retirée n'est plus trouvée");
    EGAL(0, table_taille(t), "nombre de clés après le retrait");
    table_detruire(t);
}

TEST(cle_copiee, "L'appelant réutilise son tampon") {
    struct table *t = table_creer(8);
    VRAI(t != NULL, "table_creer(8) rend une table");
    char nom[] = "U12";
    table_mettre(t, nom, 1200);
    nom[1] = '9';
    int32_t valeur = 0;
    VRAI(table_lire(t, "U12", &valeur), "la table garde \"U12\", même si l'appelant change son propre texte");
    table_detruire(t);
}
