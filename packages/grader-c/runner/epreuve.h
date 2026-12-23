/* Tests en C de Level Up. Un fichier de tests inclut cet en-tête et déclare des tests :
 *
 *   #include "epreuve.h"
 *   #include "bits.h"
 *
 *   TEST(double_de_deux, "Le double de 2 vaut 4") {
 *       EGAL(4, doubler(2), "doubler(2)");
 *   }
 *
 * Chaque test tourne dans son propre processus. Le premier contrôle qui échoue arrête le test.
 * Le dernier argument est un message au format de printf : ce que l'on vérifie, sans donner la méthode.
 */
#ifndef EPREUVE_H
#define EPREUVE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

struct lu_test {
    const char *fichier;
    const char *nom;
    int ligne;
    void (*corps)(void);
    struct lu_test *suivant;
};

void lu_inscrire(struct lu_test *t);
void lu_echec(const char *attendu, const char *obtenu, const char *format, ...) __attribute__((format(printf, 3, 4), noreturn));
const char *lu_ecrire_entier(long long v);
const char *lu_ecrire_naturel(unsigned long long v);
const char *lu_ecrire_hexa(unsigned long long v, size_t octets);
const char *lu_ecrire_reel(double v);
const char *lu_ecrire_pointeur(const void *v);
const char *lu_ecrire_texte(const char *v);
const char *lu_ecrire_entiers(const void *t, size_t n, size_t taille, int signe);
bool lu_memes_textes(const char *a, const char *b);
bool lu_proches(double a, double b, double ecart);
long lu_appel(const void *fonction, const long arguments[6]);

#define TEST(nom, libelle)                                                                       \
    static void lu_corps_##nom(void);                                                            \
    static struct lu_test lu_test_##nom = {__FILE__, #nom, __LINE__, lu_corps_##nom, 0};         \
    __attribute__((constructor)) static void lu_inscrit_##nom(void) { lu_inscrire(&lu_test_##nom); } \
    static void lu_corps_##nom(void)

#define LU_ECRIRE(v)                                                                             \
    _Generic((v),                                                                                \
        float: lu_ecrire_reel, double: lu_ecrire_reel,                                           \
        unsigned int: lu_ecrire_naturel, unsigned long: lu_ecrire_naturel, unsigned long long: lu_ecrire_naturel, \
        int: lu_ecrire_entier, long: lu_ecrire_entier, long long: lu_ecrire_entier,              \
        default: lu_ecrire_pointeur)(v)

/* Deux nombres (ou deux pointeurs) égaux, au sens de == en C. */
#define EGAL(attendu, obtenu, ...)                                                               \
    do {                                                                                         \
        __typeof__(1 ? (attendu) : (obtenu)) lu_a = (attendu), lu_o = (obtenu);          \
        if (!(lu_a == lu_o)) lu_echec(LU_ECRIRE(lu_a), LU_ECRIRE(lu_o), __VA_ARGS__);            \
    } while (0)

/* Même contrôle, affiché en hexadécimal : pour les bits et les masques. */
#define EGAL_HEXA(attendu, obtenu, ...)                                                          \
    do {                                                                                         \
        __typeof__(obtenu) lu_o = (obtenu);                                                      \
        __typeof__(lu_o) lu_a = (__typeof__(lu_o))(attendu);                                     \
        if (lu_a != lu_o)                                                                        \
            lu_echec(lu_ecrire_hexa((unsigned long long)lu_a, sizeof lu_a),                      \
                     lu_ecrire_hexa((unsigned long long)lu_o, sizeof lu_o), __VA_ARGS__);        \
    } while (0)

/* Deux chaînes de caractères de même contenu (NULL n'est égal qu'à NULL). */
#define EGAL_TEXTE(attendu, obtenu, ...)                                                         \
    do {                                                                                         \
        const char *lu_a = (attendu), *lu_o = (obtenu);                                          \
        if (!lu_memes_textes(lu_a, lu_o)) lu_echec(lu_ecrire_texte(lu_a), lu_ecrire_texte(lu_o), __VA_ARGS__); \
    } while (0)

/* Les n premières cases de deux tableaux d'entiers du même type. */
#define EGAL_TABLEAU(attendu, obtenu, n, ...)                                                    \
    do {                                                                                         \
        const __typeof__(*(obtenu)) *lu_a = (attendu), *lu_o = (obtenu);                         \
        size_t lu_n = (n);                                                                       \
        for (size_t lu_i = 0; lu_i < lu_n; lu_i++)                                               \
            if (lu_a[lu_i] != lu_o[lu_i])                                                        \
                lu_echec(lu_ecrire_entiers(lu_a, lu_n, sizeof *lu_a, ((__typeof__(*lu_a))-1) < 1), \
                         lu_ecrire_entiers(lu_o, lu_n, sizeof *lu_o, ((__typeof__(*lu_o))-1) < 1), __VA_ARGS__); \
    } while (0)

/* Deux réels à moins de `ecart` l'un de l'autre. */
#define PROCHE(attendu, obtenu, ecart, ...)                                                      \
    do {                                                                                         \
        double lu_a = (attendu), lu_o = (obtenu);                                                \
        if (!lu_proches(lu_a, lu_o, (ecart))) lu_echec(lu_ecrire_reel(lu_a), lu_ecrire_reel(lu_o), __VA_ARGS__); \
    } while (0)

#define VRAI(condition, ...)                                                                     \
    do {                                                                                         \
        if (!(condition)) lu_echec("vrai", "faux", __VA_ARGS__);                                 \
    } while (0)

#define FAUX(condition, ...)                                                                     \
    do {                                                                                         \
        if (condition) lu_echec("faux", "vrai", __VA_ARGS__);                                    \
    } while (0)

/* Appelle une fonction (écrite en assembleur, le plus souvent) avec six arguments entiers au plus et rend rax. Le test
 * échoue si la fonction a changé un registre qu'elle doit rendre intact (rbx, rbp, r12 à r15). */
#define APPEL(fonction, ...) lu_appel((const void *)(fonction), (const long[6]){__VA_ARGS__})

#endif
