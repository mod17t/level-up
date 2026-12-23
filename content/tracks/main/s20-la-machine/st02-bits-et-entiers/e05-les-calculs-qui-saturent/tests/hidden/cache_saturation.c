#include "epreuve.h"
#include "saturation.h"

/* Des valeurs ordinaires, et les bornes avec leurs voisines. */
static const int32_t VALEURS[] = {INT32_MIN, INT32_MIN + 1, INT32_MIN + 2, -1073741825, -1073741824, -65536, -46341, -101, -2, -1, 0,
                                  1, 2, 3, 100, 46340, 46341, 65536, 1073741823, 1073741824, INT32_MAX - 1, INT32_MAX};
enum { NOMBRE = sizeof VALEURS / sizeof VALEURS[0] };

static int64_t borne(int64_t exact) { return exact > INT32_MAX ? INT32_MAX : exact < INT32_MIN ? INT32_MIN : exact; }

#define PARTOUT(exact, obtenu, message)                                  \
    for (int i = 0; i < NOMBRE; i++)                                     \
        for (int j = 0; j < NOMBRE; j++) {                               \
            int64_t a = VALEURS[i], b = VALEURS[j];                      \
            EGAL(exact, (int64_t) obtenu((int32_t) a, (int32_t) b), message); \
        }

TEST(addition_partout, "Ajouter : près des bornes et ailleurs") {
    PARTOUT(borne(a + b), ajouter, "Une addition ne donne ni la somme exacte ni la bonne borne");
}

TEST(soustraction_partout, "Soustraire : près des bornes et ailleurs") {
    PARTOUT(borne(a - b), soustraire, "Une soustraction ne donne ni la différence exacte ni la bonne borne");
}

TEST(multiplication_partout, "Multiplier : près des bornes et ailleurs") {
    PARTOUT(borne(a * b), multiplier, "Un produit n'est ni exact ni ramené à la bonne borne");
}

TEST(moyenne_partout, "La moyenne : exacte, et coupée vers zéro") {
    PARTOUT((a + b) / 2, moyenne, "Une moyenne est fausse, ou n'est pas coupée vers zéro");
    for (int32_t a = -9; a <= 9; a++)
        for (int32_t b = -9; b <= 9; b++) EGAL((a + b) / 2, moyenne(a, b), "Une moyenne de petits nombres est fausse, ou n'est pas coupée vers zéro");
}

TEST(cumul_bornes, "Le cumul : les deux bornes") {
    EGAL(INT64_MAX, cumuler(INT64_MAX - 5, 6), "Un cumul trop grand doit rendre la borne du haut");
    EGAL(INT64_MAX, cumuler(INT64_MAX, INT64_MAX), "Un cumul trop grand doit rendre la borne du haut");
    EGAL(INT64_MIN, cumuler(INT64_MIN + 5, -6), "Un cumul trop petit doit rendre la borne du bas");
    EGAL(INT64_MIN, cumuler(INT64_MIN, INT64_MIN), "Un cumul trop petit doit rendre la borne du bas");
}

TEST(cumul_exact, "Le cumul : exact dès qu'il tient") {
    EGAL(INT64_MAX, cumuler(INT64_MAX - 5, 5), "Un cumul qui atteint juste la borne est encore exact");
    EGAL(INT64_MAX - 1, cumuler(INT64_MAX - 5, 4), "Un cumul qui tient doit être exact, même près de la borne");
    EGAL(INT64_MIN + 1, cumuler(INT64_MIN + 5, -4), "Un cumul qui tient doit être exact, même près de la borne");
    EGAL((int64_t) -1, cumuler(INT64_MAX, INT64_MIN), "Deux nombres de signes opposés s'ajoutent toujours exactement");
    EGAL((int64_t) -1, cumuler(INT64_MIN, INT64_MAX), "Deux nombres de signes opposés s'ajoutent toujours exactement");
    EGAL(INT64_MIN, cumuler(0, INT64_MIN), "Ajouter à zéro doit rendre la mesure telle quelle");
    EGAL(INT64_C(5000000000), cumuler(INT64_C(4999999999), 1), "Un cumul au-delà de 32 bits doit rester exact");
}
