#ifndef POSE_H
#define POSE_H

#include <stddef.h>
#include <stdint.h>
#include "p8o.h"

#define TAILLE_IMAGE 256

/* Un symbole et son adresse finale. */
struct adresse {
    char nom[9];
    uint8_t adresse;
};

enum pose { POSE_OK, POSE_TROP_GRAND, POSE_SYMBOLE_ABSENT };

size_t relever_exports(const struct module *m, size_t base, struct adresse sorties[]);
enum pose poser_module(const struct module *m, size_t base, const struct adresse connus[], size_t nb, uint8_t image[TAILLE_IMAGE]);

#endif
