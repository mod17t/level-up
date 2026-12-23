## Le pont avec Java et PHP

En Java, `new` crée un objet, et le ramasse-miettes le reprend quand plus personne ne le désigne. En PHP, un compteur de
références fait ce travail. En C, personne ne le fait : tu demandes la mémoire, et tu la rends. À l'étape précédente, tous
les tableaux avaient une taille écrite d'avance ; ici, elle se choisit pendant l'exécution.

## La pile : des cadres qui disparaissent

Chaque appel de fonction reçoit un **cadre** sur la pile : ses paramètres, ses variables locales, l'endroit où revenir. Le
cadre naît à l'appel et disparaît au retour. Sur x86-64, la pile grandit vers les petites adresses.

```
 pendant l'appel de releve()                  après son retour
 [ main     | p = ?            ]              [ main     | p = 0x…44        ]
 [ releve   | t = {12, 7, 30}  ] ← 0x…44      [ (libre : le prochain appel écrira ici) ]
```

Rendre l'adresse d'une variable locale est donc une faute : la case existe encore, mais elle n'est plus à toi. gcc prévient
(`function returns address of local variable`) quand il s'en aperçoit, et il rend alors souvent `NULL` à la place. La pile est petite, 8 Mo le plus souvent sous Linux :
ni très grands tableaux, ni récursion sans fin.

| Où vit la donnée | Exemple | Son adresse est valable |
|---|---|---|
| Pile | `int32_t t[3];` dans une fonction | jusqu'au retour de cette fonction |
| Tas | `malloc(12)` | jusqu'à `free` |
| Mémoire du programme | une variable hors de toute fonction, la chaîne constante `"U12"` | du début à la fin |

## Le tas : demander et rendre

```c
#include <stdlib.h>

int32_t *t = malloc(n * sizeof *t);      // n cases d'un seul tenant, au contenu quelconque
if (t == NULL) return false;             // la demande a échoué
/* … */
free(t);                                 // une fois, et une seule
```

- `malloc(octets)` rend l'adresse d'un bloc, ou `NULL`. `sizeof *t` est la taille d'une case ; lire une case jamais écrite est une faute.
- `calloc(n, taille)` réserve n cases **mises à zéro**, et vérifie que `n * taille` ne déborde pas.
- `free(p)` attend l'adresse exacte rendue par `malloc`. `free(NULL)` ne fait rien. Après `free(p)`, p contient toujours l'ancienne
  adresse, qui ne vaut plus rien.

## Qui rend le bloc ?

Chaque bloc a un **propriétaire** : celui qui doit le rendre. C'est une règle entre programmeurs, que le compilateur ne connaît pas.
Elle s'écrit donc dans le contrat de la fonction :

```c
/* Rend une copie du texte, à libérer par l'appelant, ou NULL si la mémoire manque. */
char *dupliquer(const char *s) {
    size_t octets = strlen(s) + 1;       // strlen ne compte pas le zéro final
    char *copie = malloc(octets);
    if (copie != NULL) memcpy(copie, s, octets);
    return copie;
}
```

`<string.h>` fournit `strlen` (longueur), `strcmp` (0 si deux textes sont égaux) et `memcpy(vers, depuis, octets)`, pour deux zones
qui ne se chevauchent pas. Quand plusieurs demandes se suivent et que l'une échoue, rends celles qui ont réussi avant de partir.

## Quatre fautes, quatre messages

| Faute | Ce qu'affiche la correction |
|---|---|
| Fuite | Fuite de mémoire : 12 octets (1 bloc) jamais libérés, bloc demandé dans journal.c, ligne 10. |
| Double libération | Double libération : ce bloc a déjà été rendu par free (journal.c, ligne 11). |
| Usage après `free` | Bloc déjà libéré : ton code lit 4 octets dans un bloc rendu par free à la ligne 14 de journal.c (journal.c, ligne 15). |
| Adresse d'une locale | Adresse périmée : ton code lit 4 octets dans une variable locale qui n'existe plus (journal.c, ligne 19). |

Une fuite donne la ligne de la **demande** : à toi de trouver où le bloc aurait dû être rendu. Sans ces outils, les trois autres sont
des comportements indéfinis, qui peuvent rester invisibles des semaines.

## Agrandir un bloc

`realloc(p, octets)` rend un bloc de la nouvelle taille, avec l'ancien contenu. Il peut changer d'adresse : l'ancienne ne vaut alors
plus rien. S'il échoue, il rend `NULL` et **l'ancien bloc existe toujours**. `realloc(NULL, octets)` agit comme `malloc`.

```c
int32_t *plus = realloc(t, 2 * n * sizeof *t);
if (plus == NULL) return false;          // t est toujours valable, et toujours à rendre
t = plus;
```

Un **tableau dynamique** (l'`ArrayList` de Java) garde trois champs : l'adresse, la taille utilisée, la capacité du bloc. Plein, il double
sa capacité : c'est l'ajout en O(1) amorti de la saison 17. Attention aux tailles énormes : `n * 4` est calculé sur 64 bits et
reboucle. On compare **avant** de multiplier : si `n > SIZE_MAX / 4`, le produit déborde (`SIZE_MAX` est le plus grand `size_t`).

## Des maillons sur le tas

`struct maillon { int32_t valeur; struct maillon *suivant; };` décrit une liste chaînée (saison 8) : un bloc par maillon, `NULL` à la fin.
Pour tout rendre, lis `suivant` **avant** de libérer le maillon : après, il n'est plus lisible.

Un tableau de pointeurs se note `struct maillon **cases` : `cases` désigne sa première case, et `cases[i]` contient l'adresse d'un maillon,
ou `NULL`. Il s'obtient avec `calloc(n, sizeof *cases)` : sur x86-64, une adresse dont tous les octets sont nuls est bien `NULL`.

Un fichier `.h` peut annoncer un type sans ses champs, avec `struct liste;`. L'appelant n'a alors que des pointeurs, et seul le
fichier `.c` connaît l'intérieur : c'est le `private` du C.

## Comment marche malloc

Un allocateur tient une grande zone d'octets, découpée en blocs collés. `free(p)` ne reçoit qu'une adresse : la taille est donc
notée juste avant, dans un **en-tête**. Un exemple avec des en-têtes de 16 octets
(un `size_t`, un `bool` et 7 octets vides, car une structure occupe un multiple de son alignement) :

```
 0          16                  80        96                 192       208              512
 [ 80 pris ][ 64 octets confiés ][ 112 pris ][ 96 octets confiés][ 320 libre ][ …           ]
   en-tête    ← malloc rend 16     en-tête     ← malloc rend 96    en-tête
```

- **Parcourir** : l'adresse d'un en-tête plus la taille notée donne l'en-tête suivant.
- **Découper** : un bloc libre trop grand est coupé en deux ; le reste devient un bloc libre, avec son propre en-tête.
- **Fusionner** : deux blocs libres voisins sont réunis. Sans cela, la zone se **fragmente** : beaucoup de place, en miettes.

Les blocs commencent à un multiple de 16 : c'est l'**alignement** qui convient à tous les types courants. On arrondit donc les
tailles : `(n + 15) / 16 * 16` donne 16 pour 1, 16 pour 16, 32 pour 17. Mais si n est proche de `SIZE_MAX`, `n + 15` reboucle et donne un
petit nombre. Pour connaître le reste d'une adresse, on la convertit en entier : `(uintptr_t)p % 16`.

Pour écrire un en-tête au milieu d'une zone, on convertit une adresse d'octet : `struct entete *e = (struct entete *)(zone + position);`,
où `zone` est un `unsigned char *`. L'adresse doit être un multiple de l'alignement de la structure.
