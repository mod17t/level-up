## Le pont avec le P8 et avec Java

Le P8 sait faire `LIRE_PAR r0, [r1]` : aller lire la case dont **l'adresse** est dans r1. C'est toute l'idée de cette
étape. En Java, une variable contient une référence vers un objet, mais tu ne vois jamais l'adresse. En C, tu la
vois, tu la calcules, et rien ne t'arrête quand elle est fausse.

## Une adresse, une case

La mémoire est une longue rangée d'octets numérotés. Le numéro d'un octet est son **adresse**. Un `int32_t` occupe
quatre octets ; son adresse est celle du premier.

```c
int32_t x = 7;
int32_t *p = &x;      // p contient l'adresse de x
*p = 9;               // écrit dans la case que p désigne : x vaut 9
```

```
 adresse    1000 1001 1002 1003      1008 … 1015
           [         9         ]    [    1000    ]
                    x                      p           (adresses inventées)
```

- `int32_t *p` : p est un **pointeur**, une variable qui contient l'adresse d'un `int32_t`. Sur x86-64, il occupe 8 octets.
- `&x` se lit « adresse de x ». `*p`, dans un calcul, se lit « ce qui se trouve à l'adresse p ».
- `NULL` est l'adresse « nulle part ». Lire ou écrire `*p` quand p vaut `NULL` est un comportement indéfini.

## Rendre plusieurs résultats

En C, un argument est **toujours copié**. Pour qu'une fonction change une variable de l'appelant, on lui donne l'adresse :

```c
void partager(int32_t total, int32_t parts, int32_t *quotient, int32_t *reste) {
    *quotient = total / parts;
    *reste = total % parts;
}

int32_t q = 0, r = 0;
partager(17, 5, &q, &r);        // q vaut 3, r vaut 2
```

Avec `const int32_t *t`, la fonction promet de ne pas modifier ce que t désigne : `t[0] = 1` ne compile plus.

## Les tableaux

`int32_t t[5] = {10, 20, 30, 40, 50};` réserve cinq cases **collées**, numérotées de 0 à 4. Les cases non citées
valent 0 : `int32_t t[5] = {0};` met tout à zéro.

```
 t      t+1    t+2    t+3    t+4    t+5
[ 10 ] [ 20 ] [ 30 ] [ 40 ] [ 50 ]  ← pas une case du tableau
 1000   1004   1008   1012   1016   1020
```

- Ajouter 1 à un pointeur avance d'un **élément**, ici de 4 octets. `t[i]` est une autre écriture de `*(t + i)`.
- La soustraction de deux pointeurs du même tableau compte les éléments : `&t[3] - &t[0]` vaut 3.
- `*p++` rend la case désignée par p, **puis** avance p. `(*p)++` ajoute 1 à la case et ne bouge pas p.
- `t + 5`, juste après la fin, se calcule et se compare (`p < t + 5`). La lire est interdit.

Une fonction reçoit seulement l'adresse de la première case. `sizeof t`, la taille en octets, vaut 20 là où t est
déclaré, mais 8 dans la fonction : c'est la taille d'un pointeur. On passe donc la longueur à part, en `size_t`.

```c
int32_t total(const int32_t *t, size_t n) {
    int32_t somme = 0;
    for (size_t i = 0; i < n; i++) somme += t[i];
    return somme;
}
```
Attention : `size_t` est non signé. Quand n vaut 0, `n - 1` est le plus grand des nombres.
**Copier dans soi-même.** Avec t = {1, 2, 3, 4, 5}, la boucle `for (size_t i = 0; i < 4; i++) t[i + 1] = t[i];` semble
décaler le tableau. Elle donne {1, 1, 1, 1, 1} : chaque tour lit une case que le tour d'avant vient d'écraser. Dessine
toujours les premiers tours.

## Sortir du tableau

Java lève une exception. Le C ne vérifie rien : lire `t[5]` est un **comportement indéfini**. Souvent, le programme lit
la donnée voisine et continue avec un résultat faux. Ici, tes tests tournent avec **ASan**, un outil qui surveille chaque
accès. Si la boucle de `total` s'écrit `i <= n`, il répond :

```
Débordement : ton code lit 4 octets juste après un bloc de 12 octets obtenu par malloc (journal.c, ligne 6).
```

Lis-le dans l'ordre : la faute ; lecture ou écriture, et combien d'octets (4 : un `int32_t`) ; où (12 octets, donc trois
cases : c'est `t[3]`) ; la ligne. `malloc` réserve un bloc, tu l'apprendras à l'étape suivante : ici, c'est le
tableau du test. La ligne est celle de l'accès ; l'erreur est parfois plus haut, dans le calcul de l'indice.

## Les chaînes

Un `char` est un octet, et `'A'` est le nombre 65. Une **chaîne** est un tableau de `char` fini par un octet nul, écrit `'\0'`.
Sa longueur n'est notée nulle part : on avance jusqu'au zéro.

```
 char nom[6] = "U12";      [ 'U' ] [ '1' ] [ '2' ] [ '\0' ] [ '\0' ] [ '\0' ]
```

« U12 » a 3 caractères et prend **4 octets**. `const char *s = "U12";` désigne une chaîne constante : la modifier est un
comportement indéfini. `a == b` compare deux adresses, jamais deux textes. Dans printf : `%s` pour une chaîne, `%c` pour un
caractère, `%zu` pour un `size_t`.

Avec gcc sur x86-64, `char` est signé : l'octet 0xC3 (le début de « é » en UTF-8) vaut −61. Pour comparer des octets,
convertis d'abord : `(unsigned char)c` vaut 195.

## Les structures

```c
#define VOIES 8                                    // partout ensuite, VOIES est remplacé par 8
enum etat { LIBRE, OCCUPE };                       // des constantes entières : LIBRE vaut 0, OCCUPE vaut 1
struct sonde { char nom[4]; int32_t tension; };    // deux champs, rangés l'un après l'autre

struct sonde a = {"U12", 5};
struct sonde b = a;                                // copie tous les champs, contrairement à Java
b.tension = 6;                                     // a.tension vaut toujours 5
struct sonde *p = &a;
p->tension = 8;                                    // même sens que (*p).tension = 8
```

Un `struct sonde` occupe 8 octets. Le compilateur peut laisser des octets vides entre deux champs, pour qu'un entier de
4 octets commence à un multiple de 4 : `struct { uint8_t voie; int32_t tension; }` occupe 8 octets, pas 5. Ne suppose
donc jamais qu'une structure a la même forme que des octets reçus d'une machine.

## Des octets à l'entier

L'entier `0x12345678` occupe quatre octets. x86-64 est **petit-boutiste** : l'octet de poids faible est rangé en premier.
Les échanges entre machines sont souvent **gros-boutistes** : le poids fort arrive en premier.

```
petit-boutiste : 78 56 34 12        gros-boutiste : 12 34 56 78
```

On reconstruit donc la valeur à la main, par décalages (étape 2). Le résultat est le même sur toutes les machines :

```c
uint32_t v = ((uint32_t)o[0] << 8) | o[1];         // 0x12 puis 0x34 donnent 0x1234
```

La conversion compte : sans elle, `o[0]` est promu en `int`, et `o[0] << 24` peut déborder. Avant de lire n octets à
partir de `position`, vérifie qu'ils existent. Quand `position <= taille`, écris `n <= taille - position` : la forme
`position + n <= taille` peut déborder si n vient de l'extérieur.
