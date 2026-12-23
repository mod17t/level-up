## Ticket SIL-1844 · La trame du banc

Le banc envoie ses mesures en **trames** d'octets sur une liaison peu sûre : une trame peut arriver coupée, abîmée, ou mentir sur
sa taille. Écris le nouveau lecteur dans `trame.c`. Il ne lit **jamais** hors du tampon, quoi que contiennent les octets.

### Le format

| Indices | Taille | Contenu |
|---|---|---|
| 0 | 1 | la marque, toujours `0xB4` |
| 1 à 2 | 2 | L, le nombre d'octets du corps |
| 3 à L + 2 | L | le corps |
| L + 3 | 1 | la somme de contrôle : la somme de **tous** les octets précédents, marque comprise, modulo 256 |

Dans le corps, à partir de son début : le numéro du banc (2 octets), l'instant (4 octets), le nombre N de tensions (1 octet),
puis les N tensions, des entiers **signés** de 2 octets. Tous les entiers de plusieurs octets sont **gros-boutistes**. Exemple, une
trame de 15 octets, avec L = 11 :

```
B4   00 0B   00 03   00 00 01 00   02   04 B0   FF FB   73
     L = 11  banc 3  instant 256   N=2  1200    -5      somme
```

### L'en-tête fourni

```c
#define MARQUE 0xB4
#define MESURES_MAX 16

enum resultat { TRAME_LUE, TRAME_SANS_MARQUE, TRAME_INCOMPLETE, TRAME_ABIMEE, TRAME_INCOHERENTE };

struct trame {
    uint16_t banc;
    uint32_t instant;
    size_t nombre;                      /* nombre de tensions reçues */
    int16_t tensions[MESURES_MAX];      /* en millivolts */
};

enum resultat lire_trame(const uint8_t *octets, size_t taille, struct trame *trame, size_t *lus);
size_t lire_flux(const uint8_t *octets, size_t taille, struct trame *trames, size_t max, size_t *lus);
```

### `lire_trame`

`octets` désigne les `taille` octets reçus jusqu'ici. La fonction cherche une trame **à leur début** et rend, dans cet ordre :

1. `TRAME_INCOMPLETE` si `taille` vaut 0 ;
2. `TRAME_SANS_MARQUE` si le premier octet n'est pas la marque, même s'il est seul ;
3. `TRAME_INCOMPLETE` si la trame n'est pas arrivée en entier, somme de contrôle comprise ;
4. `TRAME_ABIMEE` si la somme de contrôle est fausse ;
5. `TRAME_INCOHERENTE` si le corps ne contient pas exactement ses champs et ses N tensions, ou si N dépasse `MESURES_MAX` ;
6. `TRAME_LUE` sinon. Elle remplit alors `*trame` et met dans `*lus` le nombre d'octets de la trame.

Des octets peuvent suivre la trame : ils ne la rendent pas fausse et ne comptent pas dans `*lus`. Quand la trame n'est
pas lue, `*trame` et `*lus` restent **intacts**. Le contenu des cases de `tensions` au-delà de `nombre` est libre.

### `lire_flux`

Les trames arrivent souvent à plusieurs, collées les unes aux autres. `lire_flux` lit les trames qui se suivent depuis le début du
tampon et les range dans `trames`, dans l'ordre. Elle s'arrête quand `max` trames sont rangées, ou à la première trame que
`lire_trame` refuse, sans chercher plus loin. Elle rend le nombre de trames lues et met dans `*lus` le nombre total d'octets de ces
trames (0 s'il n'y en a aucune). `trames` a `max` cases.
