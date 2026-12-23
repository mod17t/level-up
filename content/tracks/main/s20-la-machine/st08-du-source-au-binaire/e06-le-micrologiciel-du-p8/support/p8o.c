#include <string.h>
#include "p8o.h"

#define TAILLE_ENTETE 7
#define TAILLE_NOM 8
#define TAILLE_SYMBOLE 10
#define TAILLE_RELOCATION 2

struct symbole module_symbole(const struct module *m, size_t i) {
    const uint8_t *entree = m->symboles + i * TAILLE_SYMBOLE;
    struct symbole s;
    memcpy(s.nom, entree, TAILLE_NOM);
    s.nom[TAILLE_NOM] = '\0';
    s.genre = entree[TAILLE_NOM];
    s.valeur = entree[TAILLE_NOM + 1];
    return s;
}

struct relocation module_relocation(const struct module *m, size_t i) {
    const uint8_t *entree = m->relocations + i * TAILLE_RELOCATION;
    struct relocation r = {entree[0], entree[1]};
    return r;
}

/* Vrai si chaque symbole et chaque relocation du module respectent les règles du format. */
static int contenu_valide(const struct module *m) {
    for (size_t i = 0; i < m->nb_symboles; i++) {
        struct symbole s = module_symbole(m, i);
        if (s.genre > SYMBOLE_ATTENDU) return 0;
        if (s.genre != SYMBOLE_ATTENDU && s.valeur > m->taille_code) return 0;
    }
    for (size_t i = 0; i < m->nb_relocations; i++) {
        struct relocation r = module_relocation(m, i);
        if (r.position >= m->taille_code || r.symbole >= m->nb_symboles) return 0;
    }
    return 1;
}

enum lecture module_ouvrir(struct module *m, const uint8_t *octets, size_t taille) {
    if (taille < TAILLE_ENTETE) return LECTURE_TAILLE;
    if (memcmp(octets, "P8O1", 4) != 0) return LECTURE_SIGNATURE;

    m->taille_code = octets[4];
    m->nb_symboles = octets[5];
    m->nb_relocations = octets[6];
    size_t attendue = TAILLE_ENTETE + m->taille_code + m->nb_symboles * TAILLE_SYMBOLE + m->nb_relocations * TAILLE_RELOCATION;
    if (taille != attendue) return LECTURE_TAILLE;

    m->code = octets + TAILLE_ENTETE;
    m->symboles = m->code + m->taille_code;
    m->relocations = m->symboles + m->nb_symboles * TAILLE_SYMBOLE;
    return contenu_valide(m) ? LECTURE_OK : LECTURE_CONTENU;
}
