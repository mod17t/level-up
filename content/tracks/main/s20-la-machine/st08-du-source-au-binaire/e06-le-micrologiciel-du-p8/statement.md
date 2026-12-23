## Ticket SIL-1800 · Le micrologiciel du P8

Le premier P8 sort de fabrication demain. Son micrologiciel est écrit en plusieurs modules, traduits chacun de son côté en
fichier objet P8O. Il manque le dernier outil de la chaîne : **l'éditeur de liens**, qui en fait une seule image de 256
octets, prête à être chargée à l'adresse 0. Écris `lieur.c`. S'il trouve une erreur, il dit laquelle, et où.

### Ce qui est fourni

Le lecteur de l'exercice 3, `p8o.h` :

```c
enum lecture module_ouvrir(struct module *m, const uint8_t *octets, size_t taille);   /* LECTURE_OK si tout va bien */
struct symbole module_symbole(const struct module *m, size_t i);            /* champs nom, genre, valeur */
struct relocation module_relocation(const struct module *m, size_t i);      /* champs position, symbole */
```

Un `struct module` contient `code`, `taille_code`, `nb_symboles` et `nb_relocations`. Il désigne les octets du fichier, sans
les copier. Un genre vaut `SYMBOLE_LOCAL`, `SYMBOLE_EXPORTE` ou `SYMBOLE_ATTENDU`. Quand `module_ouvrir` rend `LECTURE_OK`,
les positions, les valeurs et les numéros du module sont valides. Deux relocations ne visent jamais le même octet.

Et `lieur.h` :

```c
#define TAILLE_IMAGE 256

struct fichier { const uint8_t *octets; size_t taille; };      /* un fichier objet */
struct adresse { char nom[9]; uint8_t adresse; };              /* un symbole et son adresse finale */

struct programme {
    uint8_t image[TAILLE_IMAGE];
    size_t taille;               /* la fin du dernier module */
    struct adresse *carte;       /* les symboles exportés, dans un bloc à rendre avec free */
    size_t nb_carte;
};

enum lien { LIEN_OK, LIEN_FICHIER_INVALIDE, LIEN_TROP_GRAND, LIEN_DEJA_DEFINI, LIEN_SYMBOLE_ABSENT, LIEN_MEMOIRE };

struct erreur { size_t module; char nom[9]; };                 /* où, et à propos de quel symbole */
```

### Écrire

`enum lien lier(const struct fichier fichiers[], size_t nb, struct programme *p, struct erreur *e)` relie les `nb` modules
(au moins un) et remplit `*p`, dont le contenu de départ est quelconque. Elle travaille en **quatre temps**. Chaque temps
traite tous les modules, dans l'ordre du tableau, avant que le suivant commence.

1. **Ouvrir** chaque fichier avec `module_ouvrir`. Un échec donne `LIEN_FICHIER_INVALIDE`.
2. **Placer** les modules l'un après l'autre, sans changer leur ordre. Le premier est posé à l'adresse 0. Chacun des suivants
   commence à la fin du précédent, ou un octet plus loin si cette fin est impaire : un module commence toujours à une adresse
   **paire**. Cela vaut aussi pour un module sans code. Un module qui dépasse la fin de la mémoire donne `LIEN_TROP_GRAND`.
3. **Relever** dans `carte` les symboles exportés de tous les modules, avec leur adresse finale (début du module + valeur,
   modulo 256), dans l'ordre des modules, puis de leur table. Un nom déjà relevé, dans un autre module ou dans le même, donne
   `LIEN_DEJA_DEFINI`.
4. **Corriger** les octets visés par les relocations, module par module, dans l'ordre de leur table. Comme à l'exercice 4,
   l'octet devient adresse finale du symbole + octet déjà en place, modulo 256. Un symbole local ou exporté est celui du module
   lui-même. Un symbole attendu est cherché par son nom dans `carte` ; s'il n'y est pas, c'est `LIEN_SYMBOLE_ABSENT`.

En cas de succès, elle rend `LIEN_OK`. Les octets de l'image que rien n'occupe valent 0. `taille` est l'adresse où finit le
dernier module. `*e` ne compte pas.

`void programme_liberer(struct programme *p)` rend la mémoire de la carte, puis met `carte` à `NULL` et `nb_carte` à 0. On peut
l'appeler deux fois de suite, ou après un échec de `lier`.

### Quand cela échoue

La **première** erreur rencontrée arrête tout, et `lier` rend son code. Elle remplit alors `*e` :

| Code | `e->module` : le numéro, dans `fichiers`, du module… | `e->nom` |
|---|---|---|
| `LIEN_FICHIER_INVALIDE` | dont le fichier est refusé | `""` |
| `LIEN_TROP_GRAND` | qui ne tient pas dans la mémoire | `""` |
| `LIEN_DEJA_DEFINI` | qui contient la seconde définition | le nom défini deux fois |
| `LIEN_SYMBOLE_ABSENT` | qui contient la relocation | le nom du symbole attendu |

Après un échec, `p->carte` vaut `NULL` et `p->nb_carte` vaut 0 ; le reste de `*p` ne compte pas. Rien ne fuit.

Précisions :

- deux modules peuvent avoir chacun un symbole **local** du même nom, et un troisième exporter ce nom : ce n'est pas une erreur,
  et un symbole local n'est jamais visible d'un autre module ;
- un symbole attendu qu'aucune relocation n'utilise n'est pas une erreur ;
- le nombre de modules et de symboles n'a pas de limite fixée d'avance ;
- les fichiers ne sont pas modifiés ;
- comme à l'étape 5, `lieur.h` remplace `malloc`, `calloc` et `realloc` par des versions surveillées, que les tests peuvent faire
  échouer. Si une demande est refusée, `lier` rend `LIEN_MEMOIRE`, et `*e` ne compte pas.

### Un exemple

```text
module 0, 7 octets : LIRE r0, [mesure] · APPELER doubler · ARRET · mesure (local, position 6) : 21
module 1, 4 octets : doubler (exporté, position 0) : AJOUTER r0, r0 · REVENIR

image  20 06  C0 08  00 00  15 | 00 | 50 00  D0 00     taille 12, carte : doubler → 8
```

Le module 0 finit à l'adresse 7. Le module 1 commence donc à 8. Exécutée par le P8, cette image laisse 42 dans `r0`. Les tests
chargent aussi un micrologiciel de quatre modules dans le simulateur, et regardent ce qu'il calcule.
