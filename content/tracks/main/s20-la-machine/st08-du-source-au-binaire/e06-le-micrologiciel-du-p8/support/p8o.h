#ifndef P8O_H
#define P8O_H

#include <stddef.h>
#include <stdint.h>

/* Ce que rend module_ouvrir. */
enum lecture { LECTURE_OK, LECTURE_SIGNATURE, LECTURE_TAILLE, LECTURE_CONTENU };

/* Le genre d'un symbole, tel qu'il est écrit dans le fichier : 0, 1 ou 2. */
enum genre { SYMBOLE_LOCAL, SYMBOLE_EXPORTE, SYMBOLE_ATTENDU };

/* Un fichier objet ouvert : les pointeurs désignent des octets du fichier, rien n'est copié. */
struct module {
    const uint8_t *code;
    const uint8_t *symboles;
    const uint8_t *relocations;
    size_t taille_code;
    size_t nb_symboles;
    size_t nb_relocations;
};

struct symbole {
    char nom[9]; /* 8 caractères au plus, et le zéro final */
    uint8_t genre;
    uint8_t valeur;
};

struct relocation {
    uint8_t position;
    uint8_t symbole;
};

enum lecture module_ouvrir(struct module *m, const uint8_t *octets, size_t taille);
struct symbole module_symbole(const struct module *m, size_t i);
struct relocation module_relocation(const struct module *m, size_t i);

#endif
