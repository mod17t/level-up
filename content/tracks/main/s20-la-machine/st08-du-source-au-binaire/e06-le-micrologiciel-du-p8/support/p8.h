#ifndef P8_H
#define P8_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

/* Le P8 de l'étape 1 : quatre registres, un compteur, un indicateur, 256 octets de mémoire. */
struct p8 {
    uint8_t r[4];
    uint8_t pc;
    bool z;
    uint8_t memoire[256];
};

/* Pourquoi le processeur s'est arrêté. */
enum p8_fin { P8_ARRET, P8_INCONNUE, P8_TROP_LONG };

/* Met tout à zéro, puis copie le programme à l'adresse 0 (256 octets au plus). */
void p8_charger(struct p8 *p, const uint8_t *programme, size_t taille);

/* Exécute jusqu'à ARRET, une instruction inconnue, ou tours_max instructions. */
enum p8_fin p8_executer(struct p8 *p, int tours_max);

#endif
