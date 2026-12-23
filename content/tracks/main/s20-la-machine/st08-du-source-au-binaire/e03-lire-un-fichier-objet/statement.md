## Ticket SIL-1883 · Lire un fichier objet

Chaque module du micrologiciel est livré dans un fichier objet au format **P8O**, une version très réduite d'ELF. Avant de
relier les modules, il faut savoir lire ces fichiers, et refuser ceux qui sont abîmés. Complète `p8o.c`.

### Le format P8O

Tous les nombres tiennent sur un octet. Le fichier contient, dans l'ordre et sans rien entre les parties :

| Partie | Taille en octets | Contenu |
|---|---|---|
| signature | 4 | les caractères `P`, `8`, `O` (la lettre) et `1` |
| tailles | 3 | C, le nombre d'octets de code ; S, le nombre de symboles ; R, le nombre de relocations |
| code | C | les instructions et les données du module |
| table des symboles | 10 × S | une entrée de 10 octets par symbole |
| table des relocations | 2 × R | une entrée de 2 octets par relocation |

Un **symbole** : 8 octets pour le nom, complété par des zéros s'il est plus court (un nom de 8 caractères n'a donc **pas** de
zéro final) ; 1 octet pour le genre (0 local, 1 exporté, 2 attendu) ; 1 octet pour la valeur, sa position dans le code.

Une **relocation** : 1 octet pour la position, dans le code, de l'octet à corriger ; 1 octet pour le numéro du symbole visé.
La première entrée d'une table porte le numéro 0.

Exemple, un module qui double une réserve (36 octets, écrits en hexadécimal) :

```text
50 38 4F 31                       P 8 O 1
07 02 01                          7 octets de code, 2 symboles, 1 relocation
20 00  50 00  D0 00  15           LIRE r0, [?] · AJOUTER r0, r0 · REVENIR · la donnée 21
64 6F 75 62 6C 65 72 00  01  00   « doubler », exporté, position 0
72 65 73 65 72 76 65 00  00  06   « reserve », local, position 6
01 01                             à la position 1, écrire l'adresse du symbole 1 (« reserve »)
```

### Ce qui est annoncé dans `p8o.h`

```c
enum lecture { LECTURE_OK, LECTURE_SIGNATURE, LECTURE_TAILLE, LECTURE_CONTENU };
enum genre { SYMBOLE_LOCAL, SYMBOLE_EXPORTE, SYMBOLE_ATTENDU };   /* 0, 1, 2 */

struct module {
    const uint8_t *code;          /* le premier octet du code, dans le fichier */
    const uint8_t *symboles;      /* le premier octet de la table des symboles */
    const uint8_t *relocations;   /* le premier octet de la table des relocations */
    size_t taille_code;
    size_t nb_symboles;
    size_t nb_relocations;
};
struct symbole { char nom[9]; uint8_t genre; uint8_t valeur; };
struct relocation { uint8_t position; uint8_t symbole; };
```

### Écrire

1. `struct symbole module_symbole(const struct module *m, size_t i)` rend le symbole numéro `i`. Le champ `nom` est une vraie
   chaîne C, avec son zéro final, même pour un nom de 8 caractères.
2. `struct relocation module_relocation(const struct module *m, size_t i)` rend la relocation numéro `i`. Pour ces deux
   fonctions, `m` a été ouvert avec succès et `i` est un numéro qui existe.
3. `enum lecture module_ouvrir(struct module *m, const uint8_t *octets, size_t taille)` remplit `*m`. Les trois pointeurs
   désignent des octets du fichier : rien n'est copié, rien n'est alloué, et le fichier n'est pas modifié.

`module_ouvrir` fait ces vérifications, **dans cet ordre**, et rend la première qui échoue :

- le fichier contient au moins les 7 octets de l'en-tête, sinon `LECTURE_TAILLE` ;
- la signature est la bonne, sinon `LECTURE_SIGNATURE` ;
- `taille` est exactement la taille annoncée par C, S et R, ni plus, ni moins, sinon `LECTURE_TAILLE` ;
- le contenu est cohérent, sinon `LECTURE_CONTENU` : chaque genre vaut 0, 1 ou 2 ; la valeur d'un symbole local ou exporté
  est inférieure **ou égale** à C (un symbole peut nommer la fin du code) ; chaque relocation vise un octet du code et un
  symbole qui existe. La valeur d'un symbole attendu ne compte pas.

Si tout va bien, elle rend `LECTURE_OK`. Sinon, le contenu de `*m` ne compte pas. Aucun octet n'est lu en dehors du fichier,
même s'il est coupé : les données viennent de l'extérieur, et rien ne garantit que les tailles annoncées sont vraies.
