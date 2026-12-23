#include <stdlib.h>
#include "epreuve.h"
#include "texte.h"

/* Le texte dans un bloc de la taille exacte, zéro final compris. */
static char *exact(const char *s) {
    size_t n = 0;
    while (s[n]) n++;
    char *b = malloc(n + 1);
    for (size_t i = 0; i <= n; i++) b[i] = s[i];
    return b;
}

TEST(longueur_limites, "Longueurs aux limites") {
    char *vide = exact("");
    EGAL(0, longueur(vide), "Un texte vide a une longueur nulle");
    free(vide);
    char *grand = malloc(5001);
    for (size_t i = 0; i < 5000; i++) grand[i] = 'x';
    grand[5000] = '\0';
    EGAL(5000, longueur(grand), "Un long texte se compte en entier");
    free(grand);
}

TEST(copier_juste, "Un nom qui remplit exactement la destination") {
    char *s = exact("U12");
    char *d = malloc(4);
    VRAI(copier(d, 4, s), "Un nom qui tient avec son zéro final n'est pas coupé");
    EGAL_TEXTE("U12", d, "Le nom et son zéro final remplissent toutes les cases");
    free(d);
    d = malloc(3);
    FAUX(copier(d, 3, s), "Sans place pour le zéro final, le nom est coupé");
    EGAL_TEXTE("U1", d, "Un nom coupé finit quand même par un zéro");
    free(d);
    free(s);
}

TEST(copier_petites, "Destinations minuscules") {
    char temoin = '#';
    FAUX(copier(&temoin, 0, "U12"), "Avec une capacité nulle, copier rend false");
    VRAI(temoin == '#', "Avec une capacité nulle, copier n'écrit rien");
    FAUX(copier(&temoin, 0, ""), "Avec une capacité nulle, même le texte vide ne tient pas");
    char *une = malloc(1);
    une[0] = '#';
    FAUX(copier(une, 1, "U12"), "Une seule case ne contient que le zéro final");
    EGAL_TEXTE("", une, "Une seule case reçoit le zéro final");
    une[0] = '#';
    VRAI(copier(une, 1, ""), "Le texte vide tient dans une seule case");
    EGAL_TEXTE("", une, "Le texte vide tient dans une seule case");
    free(une);
}

TEST(copier_reste, "Cases après le zéro final") {
    char d[8] = {'#', '#', '#', '#', '#', '#', '#', '#'};
    copier(d, 8, "A1");
    EGAL_TEXTE("A1", d, "La copie est un texte complet");
    for (size_t i = 3; i < 8; i++) VRAI(d[i] == '#', "copier n'écrit rien après le zéro final");
}

TEST(comparer_debut, "Un nom qui est le début d'un autre") {
    char *court = exact("U1");
    char *long_ = exact("U12");
    char *vide = exact("");
    VRAI(comparer(court, long_) < 0, "Le début d'un texte vient avant ce texte");
    VRAI(comparer(long_, court) > 0, "Un texte vient après son propre début");
    VRAI(comparer(vide, court) < 0, "Le texte vide vient avant tous les autres");
    EGAL(0, comparer(vide, vide), "Le texte vide est égal à lui-même");
    free(court);
    free(long_);
    free(vide);
}

TEST(comparer_contenu, "Même contenu à deux adresses") {
    char *a = exact("sonde A1");
    char *b = exact("sonde A1");
    EGAL(0, comparer(a, b), "Deux textes de même contenu sont égaux, où qu'ils soient rangés");
    b[7] = '2';
    VRAI(comparer(a, b) < 0, "Le dernier caractère compte aussi");
    VRAI(comparer(b, a) > 0, "Échanger les deux textes change le signe");
    free(a);
    free(b);
}

TEST(comparer_accents, "Caractères accentués") {
    VRAI(comparer("z", "\xC3\xA9") < 0, "Un octet supérieur à 127 vient après les lettres sans accent");
    VRAI(comparer("\xC3\xA9", "z") > 0, "Un octet supérieur à 127 vient après les lettres sans accent");
}
