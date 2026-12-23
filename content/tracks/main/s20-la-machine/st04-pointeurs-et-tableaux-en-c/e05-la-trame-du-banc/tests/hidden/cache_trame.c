#include <stdlib.h>
#include <string.h>
#include "epreuve.h"
#include "tests/fabrique.h"
#include "trame.h"

/* Lit une trame qui doit être refusée, et vérifie que rien n'a été écrit. */
static void refuser(const char *attendu, const uint8_t *octets, size_t taille, const char *quoi) {
    struct trame t;
    struct trame avant;
    memset(&t, 0x5A, sizeof t);
    memcpy(&avant, &t, sizeof t);
    size_t lus = 4321;
    const char *obtenu = nom_resultat(lire_trame(octets, taille, &t, &lus));
    EGAL_TEXTE(attendu, obtenu, "%s", quoi);
    EGAL(4321, lus, "Quand la trame est refusée, *lus reste intact");
    VRAI(memcmp(&t, &avant, sizeof t) == 0, "Quand la trame est refusée, *trame reste intacte");
}

/* Copie des n premiers octets dans un bloc de la taille exacte. */
static uint8_t *debut_de(const uint8_t *octets, size_t n) {
    uint8_t *b = malloc(n);
    for (size_t i = 0; i < n; i++) b[i] = octets[i];
    return b;
}

TEST(grands_nombres, "Champs aux grandes valeurs") {
    int16_t tensions[] = {INT16_MIN, INT16_MAX, -1, 0, 255, 256};
    size_t taille = 0;
    uint8_t *o = fabriquer(0xFEDC, 0xF2345678u, tensions, 6, &taille);
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_LUE", nom_resultat(lire_trame(o, taille, &t, &lus)), "Une trame juste est lue, quelles que soient ses valeurs");
    EGAL(taille, lus, "*lus compte tous les octets de la trame");
    EGAL_HEXA(0xFEDC, t.banc, "Le numéro du banc tient sur deux octets, le plus fort d'abord");
    EGAL_HEXA(0xF2345678u, t.instant, "L'instant tient sur quatre octets, le plus fort d'abord");
    EGAL(6, t.nombre, "Le nombre de tensions vient du corps");
    for (size_t i = 0; i < 6; i++) EGAL(tensions[i], t.tensions[i], "Les tensions sont des entiers signés de 16 bits");
    free(o);
}

TEST(sans_tension, "Trame sans aucune tension") {
    size_t taille = 0;
    uint8_t *o = fabriquer(7, 9, NULL, 0, &taille);
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_LUE", nom_resultat(lire_trame(o, taille, &t, &lus)), "Une trame peut ne contenir aucune tension");
    EGAL(0, t.nombre, "Une trame sans tension a un nombre nul");
    EGAL(taille, lus, "*lus compte aussi les octets d'une trame sans tension");
    free(o);
}

TEST(pleine, "Trame pleine") {
    int16_t tensions[MESURES_MAX];
    for (int i = 0; i < MESURES_MAX; i++) tensions[i] = (int16_t)(-100 * i);
    size_t taille = 0;
    uint8_t *o = fabriquer(1, 2, tensions, MESURES_MAX, &taille);
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_LUE", nom_resultat(lire_trame(o, taille, &t, &lus)), "Une trame pleine est acceptée");
    EGAL(MESURES_MAX, t.nombre, "Une trame pleine garde toutes ses tensions");
    for (int i = 0; i < MESURES_MAX; i++) EGAL(tensions[i], t.tensions[i], "Chaque tension d'une trame pleine est à sa place");
    free(o);
}

TEST(tronquees, "Trame coupée à chaque endroit possible") {
    int16_t tensions[] = {10, 20, 30};
    size_t taille = 0;
    uint8_t *o = fabriquer(5, 6, tensions, 3, &taille);
    for (size_t n = 0; n < taille; n++) {
        uint8_t *b = debut_de(o, n);
        refuser("TRAME_INCOMPLETE", b, n, "Tant qu'il manque des octets, la trame est incomplète");
        free(b);
    }
    free(o);
}

TEST(longueur_menteuse, "Longueur plus grande que ce qui est arrivé") {
    int16_t tensions[] = {10, 20};
    size_t taille = 0;
    uint8_t *o = fabriquer(5, 6, tensions, 2, &taille);
    o[1] = 0xFF;
    o[2] = 0xFF;
    refuser("TRAME_INCOMPLETE", o, taille, "Une longueur qui dépasse les octets reçus donne une trame incomplète");
    free(o);
}

TEST(nombre_menteur, "Nombre de tensions qui contredit la longueur") {
    int16_t tensions[] = {10, 20};
    size_t taille = 0;
    uint8_t *o = fabriquer(5, 6, tensions, 2, &taille);
    uint8_t faux[] = {0, 1, 3, 16, 255};
    for (size_t i = 0; i < sizeof faux; i++) {
        o[9] = faux[i];
        ressommer(o, taille);
        refuser("TRAME_INCOHERENTE", o, taille, "Le nombre de tensions doit correspondre à la longueur du corps");
    }
    free(o);
}

TEST(corps_court, "Corps trop court pour ses propres champs") {
    uint8_t corps[8] = {0, 0, 0, 0, 0, 0, 0, 0};
    for (size_t n = 0; n < 9; n++) {
        if (n == 7) continue;
        size_t taille = 0;
        uint8_t *o = emballer(corps, n, &taille);
        refuser("TRAME_INCOHERENTE", o, taille, "Un corps dont la taille ne convient pas à ses champs est incohérent");
        free(o);
    }
}

TEST(trop_de_tensions, "Plus de tensions que la structure n'en contient") {
    int16_t tensions[255] = {0};
    size_t nombres[] = {MESURES_MAX + 1, 100, 255};
    for (size_t i = 0; i < 3; i++) {
        size_t taille = 0;
        uint8_t *o = fabriquer(1, 2, tensions, nombres[i], &taille);
        refuser("TRAME_INCOHERENTE", o, taille, "Une trame de plus de MESURES_MAX tensions est incohérente");
        free(o);
    }
}

TEST(ordre_des_controles, "Plusieurs défauts à la fois") {
    int16_t tensions[] = {10, 20};
    size_t taille = 0;
    uint8_t *o = fabriquer(5, 6, tensions, 2, &taille);
    o[9] = 200;
    refuser("TRAME_ABIMEE", o, taille, "La somme de contrôle est vérifiée avant le contenu du corps");
    o[0] = 0x4B;
    refuser("TRAME_SANS_MARQUE", o, taille, "La marque est vérifiée en premier");
    refuser("TRAME_SANS_MARQUE", o, 1, "La marque se vérifie dès le premier octet reçu");
    free(o);
}

TEST(somme_fausse, "Chaque octet compte dans la somme") {
    int16_t tensions[] = {-10, 20};
    size_t taille = 0;
    uint8_t *o = fabriquer(5, 6, tensions, 2, &taille);
    for (size_t i = 3; i < taille; i++) {
        o[i] ^= 0x40;
        refuser("TRAME_ABIMEE", o, taille, "La somme de contrôle couvre tous les octets qui la précèdent");
        o[i] ^= 0x40;
    }
    free(o);
}

TEST(octets_apres, "Octets reçus après la trame") {
    int16_t tensions[] = {10, 20};
    size_t taille = 0;
    uint8_t *o = fabriquer(5, 6, tensions, 2, &taille);
    uint8_t *b = malloc(taille + 3);
    for (size_t i = 0; i < taille; i++) b[i] = o[i];
    b[taille] = b[taille + 1] = b[taille + 2] = 0xEE;
    struct trame t;
    size_t lus = 0;
    EGAL_TEXTE("TRAME_LUE", nom_resultat(lire_trame(b, taille + 3, &t, &lus)), "Des octets en plus après la trame ne la rendent pas fausse");
    EGAL(taille, lus, "*lus s'arrête à la fin de la trame, sans compter la suite");
    free(o);
    free(b);
}

/* `nombre` trames à la suite (la trame i a i tensions), dans un bloc de la taille exacte. */
static uint8_t *suite(size_t nombre, size_t *taille) {
    int16_t tensions[] = {1, 2, 3, 4, 5};
    uint8_t *b = malloc(500);
    *taille = 0;
    for (size_t i = 0; i < nombre; i++) {
        size_t n = 0;
        uint8_t *o = fabriquer((uint16_t)(40 + i), 1000, tensions, i, &n);
        memcpy(b + *taille, o, n);
        *taille += n;
        free(o);
    }
    uint8_t *exact = debut_de(b, *taille);
    free(b);
    return exact;
}

TEST(flux_entier, "Flux de plusieurs trames") {
    size_t taille = 0;
    uint8_t *o = suite(5, &taille);
    struct trame trames[8];
    size_t lus = 0;
    EGAL(5, lire_flux(o, taille, trames, 8, &lus), "Toutes les trames du flux sont lues");
    EGAL(taille, lus, "*lus additionne les octets de toutes les trames lues");
    for (size_t i = 0; i < 5; i++) {
        EGAL(40 + i, trames[i].banc, "Les trames sont rangées dans l'ordre du flux");
        EGAL(i, trames[i].nombre, "Chaque trame du flux garde son propre nombre de tensions");
    }
    free(o);
}

TEST(flux_vide, "Flux vide") {
    uint8_t *rien = malloc(0);
    struct trame t;
    size_t lus = 55;
    EGAL(0, lire_flux(rien, 0, &t, 1, &lus), "Un flux vide ne donne aucune trame");
    EGAL(0, lus, "Un flux vide met *lus à zéro");
    free(rien);
}

TEST(flux_limite, "Moins de places que de trames") {
    size_t taille = 0;
    uint8_t *o = suite(3, &taille);
    struct trame *trames = malloc(2 * sizeof *trames);
    size_t lus = 0;
    EGAL(2, lire_flux(o, taille, trames, 2, &lus), "lire_flux ne range jamais plus de max trames");
    EGAL(11 + 13, lus, "Les octets de la trame qui n'a pas trouvé de place ne sont pas comptés");
    EGAL(0, lire_flux(o, taille, trames, 0, &lus), "Sans aucune place, lire_flux ne lit aucune trame");
    EGAL(0, lus, "Sans aucune place, *lus vaut zéro");
    free(trames);
    free(o);
}

TEST(flux_interrompu, "Flux qui s'arrête sur une trame refusée") {
    size_t taille = 0;
    uint8_t *o = suite(3, &taille);
    struct trame trames[4];
    size_t lus = 0;
    uint8_t *coupe = debut_de(o, taille - 1);
    EGAL(2, lire_flux(coupe, taille - 1, trames, 4, &lus), "Une trame incomplète à la fin n'est pas comptée");
    EGAL(11 + 13, lus, "*lus s'arrête au début de la première trame refusée");
    free(coupe);
    o[11] = 0;
    EGAL(1, lire_flux(o, taille, trames, 4, &lus), "Après une trame refusée, on ne cherche pas plus loin");
    EGAL(11, lus, "*lus s'arrête au début de la première trame refusée");
    free(o);
}
