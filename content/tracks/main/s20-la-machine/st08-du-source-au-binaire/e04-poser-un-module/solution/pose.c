#include <string.h>
#include "pose.h"

size_t relever_exports(const struct module *m, size_t base, struct adresse sorties[]) {
    size_t n = 0;
    for (size_t i = 0; i < m->nb_symboles; i++) {
        struct symbole s = module_symbole(m, i);
        if (s.genre != SYMBOLE_EXPORTE) continue;
        strcpy(sorties[n].nom, s.nom);
        sorties[n].adresse = (uint8_t)(base + s.valeur);
        n++;
    }
    return n;
}

/* L'entrée de ce nom, ou NULL. */
static const struct adresse *chercher(const struct adresse connus[], size_t nb, const char *nom) {
    for (size_t i = 0; i < nb; i++) {
        if (strcmp(connus[i].nom, nom) == 0) return &connus[i];
    }
    return NULL;
}

enum pose poser_module(const struct module *m, size_t base, const struct adresse connus[], size_t nb, uint8_t image[TAILLE_IMAGE]) {
    if (base + m->taille_code > TAILLE_IMAGE) return POSE_TROP_GRAND;

    /* On corrige une copie : l'image ne change que si tout a réussi. */
    uint8_t code[TAILLE_IMAGE];
    memcpy(code, m->code, m->taille_code);
    for (size_t i = 0; i < m->nb_relocations; i++) {
        struct relocation r = module_relocation(m, i);
        struct symbole s = module_symbole(m, r.symbole);
        size_t adresse = base + s.valeur;
        if (s.genre == SYMBOLE_ATTENDU) {
            const struct adresse *connu = chercher(connus, nb, s.nom);
            if (connu == NULL) return POSE_SYMBOLE_ABSENT;
            adresse = connu->adresse;
        }
        code[r.position] = (uint8_t)(code[r.position] + adresse);
    }
    memcpy(image + base, code, m->taille_code);
    return POSE_OK;
}
