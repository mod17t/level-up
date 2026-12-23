#include <stdlib.h>
#include <string.h>
#include "fabrique.h"

void objet_donnee(struct objet *o, uint8_t octet) {
    if (o->taille >= sizeof o->code) abort();
    o->code[o->taille++] = octet;
}

void objet_instr(struct objet *o, enum code code, int a, int b, uint8_t n) {
    objet_donnee(o, (uint8_t)((unsigned)code << 4 | (unsigned)a << 2 | (unsigned)b));
    objet_donnee(o, n);
}

size_t objet_symbole(struct objet *o, const char *nom) {
    for (size_t i = 0; i < o->nb_symboles; i++)
        if (strcmp(o->symboles[i].nom, nom) == 0) return i;
    size_t longueur = strlen(nom);
    if (o->nb_symboles >= 255 || longueur > 8) abort();
    struct symbole *s = &o->symboles[o->nb_symboles];
    memset(s, 0, sizeof *s);
    memcpy(s->nom, nom, longueur);
    s->genre = SYMBOLE_ATTENDU;
    return o->nb_symboles++;
}

void objet_ici(struct objet *o, const char *nom, enum genre genre) {
    struct symbole *s = &o->symboles[objet_symbole(o, nom)];
    s->genre = (uint8_t)genre;
    s->valeur = (uint8_t)o->taille;
}

void objet_vers(struct objet *o, enum code code, int a, const char *nom, uint8_t ajout) {
    objet_instr(o, code, a, 0, ajout);
    struct relocation r = {(uint8_t)(o->taille - 1), (uint8_t)objet_symbole(o, nom)};
    o->relocations[o->nb_relocations++] = r;
}

uint8_t *objet_finir(const struct objet *o, size_t *taille) {
    *taille = 7 + o->taille + 10 * o->nb_symboles + 2 * o->nb_relocations;
    uint8_t *octets = malloc(*taille), *p = octets;
    if (!octets) abort();
    memcpy(p, "P8O1", 4);
    p[4] = (uint8_t)o->taille;
    p[5] = (uint8_t)o->nb_symboles;
    p[6] = (uint8_t)o->nb_relocations;
    memcpy(p + 7, o->code, o->taille);
    p += 7 + o->taille;
    for (size_t i = 0; i < o->nb_symboles; i++, p += 10) {
        memcpy(p, o->symboles[i].nom, 8);
        p[8] = o->symboles[i].genre;
        p[9] = o->symboles[i].valeur;
    }
    for (size_t i = 0; i < o->nb_relocations; i++, p += 2) {
        p[0] = o->relocations[i].position;
        p[1] = o->relocations[i].symbole;
    }
    return octets;
}
