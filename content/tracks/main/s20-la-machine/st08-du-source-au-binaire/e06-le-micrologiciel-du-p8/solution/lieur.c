#include <stdlib.h>
#include <string.h>
#include "lieur.h"

/* Un module ouvert, et l'adresse où il est posé. */
struct place {
    struct module module;
    size_t base;
};

static enum lien signaler(struct erreur *e, enum lien lien, size_t module, const char *nom) {
    e->module = module;
    strcpy(e->nom, nom);
    return lien;
}

static const struct adresse *chercher(const struct programme *p, const char *nom) {
    for (size_t i = 0; i < p->nb_carte; i++) {
        if (strcmp(p->carte[i].nom, nom) == 0) return &p->carte[i];
    }
    return NULL;
}

static enum lien ouvrir_tous(const struct fichier fichiers[], struct place places[], size_t nb, struct erreur *e) {
    for (size_t i = 0; i < nb; i++) {
        if (module_ouvrir(&places[i].module, fichiers[i].octets, fichiers[i].taille) != LECTURE_OK) {
            return signaler(e, LIEN_FICHIER_INVALIDE, i, "");
        }
    }
    return LIEN_OK;
}

static enum lien placer(struct place places[], size_t nb, struct programme *p, struct erreur *e) {
    for (size_t i = 0; i < nb; i++) {
        size_t base = p->taille + p->taille % 2;
        size_t fin = base + places[i].module.taille_code;
        if (fin > TAILLE_IMAGE) return signaler(e, LIEN_TROP_GRAND, i, "");
        places[i].base = base;
        memcpy(p->image + base, places[i].module.code, places[i].module.taille_code);
        p->taille = fin;
    }
    return LIEN_OK;
}

static enum lien relever(const struct place places[], size_t nb, struct programme *p, struct erreur *e) {
    size_t capacite = 0;
    for (size_t i = 0; i < nb; i++) {
        for (size_t j = 0; j < places[i].module.nb_symboles; j++) {
            struct symbole s = module_symbole(&places[i].module, j);
            if (s.genre != SYMBOLE_EXPORTE) continue;
            if (chercher(p, s.nom) != NULL) return signaler(e, LIEN_DEJA_DEFINI, i, s.nom);
            if (p->nb_carte == capacite) {
                capacite = capacite == 0 ? 8 : 2 * capacite;
                struct adresse *agrandie = realloc(p->carte, capacite * sizeof *agrandie);
                if (agrandie == NULL) return signaler(e, LIEN_MEMOIRE, i, "");
                p->carte = agrandie;
            }
            struct adresse *a = &p->carte[p->nb_carte++];
            strcpy(a->nom, s.nom);
            a->adresse = (uint8_t)(places[i].base + s.valeur);
        }
    }
    return LIEN_OK;
}

static enum lien corriger(const struct place places[], size_t nb, struct programme *p, struct erreur *e) {
    for (size_t i = 0; i < nb; i++) {
        const struct module *m = &places[i].module;
        for (size_t j = 0; j < m->nb_relocations; j++) {
            struct relocation r = module_relocation(m, j);
            struct symbole s = module_symbole(m, r.symbole);
            size_t adresse = places[i].base + s.valeur;
            if (s.genre == SYMBOLE_ATTENDU) {
                const struct adresse *a = chercher(p, s.nom);
                if (a == NULL) return signaler(e, LIEN_SYMBOLE_ABSENT, i, s.nom);
                adresse = a->adresse;
            }
            uint8_t *octet = &p->image[places[i].base + r.position];
            *octet = (uint8_t)(*octet + adresse);
        }
    }
    return LIEN_OK;
}

enum lien lier(const struct fichier fichiers[], size_t nb, struct programme *p, struct erreur *e) {
    memset(p, 0, sizeof *p);
    struct place *places = malloc(nb * sizeof *places);
    if (places == NULL) return signaler(e, LIEN_MEMOIRE, 0, "");

    enum lien lien = ouvrir_tous(fichiers, places, nb, e);
    if (lien == LIEN_OK) lien = placer(places, nb, p, e);
    if (lien == LIEN_OK) lien = relever(places, nb, p, e);
    if (lien == LIEN_OK) lien = corriger(places, nb, p, e);

    free(places);
    if (lien != LIEN_OK) programme_liberer(p);
    return lien;
}

void programme_liberer(struct programme *p) {
    free(p->carte);
    p->carte = NULL;
    p->nb_carte = 0;
}
