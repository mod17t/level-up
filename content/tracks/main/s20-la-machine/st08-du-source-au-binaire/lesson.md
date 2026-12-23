## Ce que cachait la commande gcc

En PHP, le fichier source est traduit au moment où il s'exécute. En Java, `javac` crée des `.class`, et la machine virtuelle
relie les classes au lancement. En C, tout est fait **avant** : `gcc principal.c message.c -o prog` produit un fichier
d'instructions que le processeur exécute directement. Cette commande enchaîne quatre outils :

| Étape | Commande pour s'arrêter là | Ce qui sort | Ce qu'elle vérifie |
|---|---|---|---|
| Préprocesseur | `gcc -E a.c` | du C : inclusions recopiées, macros remplacées | les fichiers inclus existent |
| Compilateur | `gcc -S a.c` | `a.s`, de l'assembleur | la syntaxe et les types, **un fichier à la fois** |
| Assembleur | `gcc -c a.c` | `a.o`, un fichier objet | les instructions existent |
| Éditeur de liens | `gcc a.o b.o -o prog` | `prog`, un exécutable | chaque nom utilisé est défini, une seule fois |

Voici les trois fichiers qui servent d'exemple :

```c
/* message.h */
#ifndef MESSAGE_H
#define MESSAGE_H
#define VERSION 8
int mesurer(int puce);
#endif

/* principal.c */
#include "message.h"
int main(void) { return mesurer(VERSION); }

/* message.c */
#include "message.h"
static int appels = 0;
static int doubler(int x) { return 2 * x; }
int mesurer(int puce) { appels++; return doubler(puce) + appels; }
```

## Le préprocesseur : du texte

Il ne connaît pas le C. `#include` recopie un fichier, `#define VERSION 8` remplace un mot par un texte. `gcc -E -P principal.c`
affiche ce que le compilateur recevra :

```text
int mesurer(int puce);
int main(void) {
    return mesurer(8);
}
```

`VERSION` a disparu, avec les lignes de la **garde d'inclusion**. `#ifndef` garde la suite seulement si le mot n'est pas encore
défini : à la seconde inclusion **dans le même fichier**, il l'est, et le contenu est sauté. Chaque fichier `.c` repart de zéro.

Si `VERSION` change, il faut donc recompiler **tous** les fichiers qui incluent `message.h` : un vieux `principal.o` contient
toujours 8.

## Le fichier objet et ses symboles

Un fichier objet (format **ELF** sous Linux) contient le code, les données, et deux tables. La première est la **table des
symboles**, que `nm` affiche :

```text
$ nm principal.o                $ nm message.o
0000000000000000 T main         0000000000000000 b appels
                 U mesurer      0000000000000000 t doubler
                                0000000000000012 T mesurer
```

- `T` : une fonction définie ici et **exportée**, avec sa position dans le code du fichier ;
- `t` : une fonction définie ici et **locale**, à cause de `static` ; `b` ou `d` : une variable locale ;
- `U` (« undefined ») : un nom utilisé ici, **attendu** d'un autre fichier.

`static` devant une fonction ou une variable globale la garde dans son fichier : deux fichiers peuvent avoir chacun leur
`doubler`. À l'inverse, `extern int total;` annonce une variable définie ailleurs. Et un en-tête **annonce** les fonctions, il
ne les définit pas : une définition dans un `.h` serait recopiée dans chaque `.c` qui l'inclut.

## Les relocations : des trous à remplir

En traduisant `principal.c`, le compilateur ne sait pas où sera `mesurer`. Il laisse un trou, et note dans la seconde table, celle
des **relocations**, comment le remplir (sorties abrégées) :

```text
$ objdump -d -M intel principal.o          $ objdump -r principal.o
   d:  e8 00 00 00 00   call 12            000000000000000e R_X86_64_PLT32  mesurer-0x4
```

« À la position 0xe, quatre octets attendent l'adresse de `mesurer` ». `e8` est le code de `call` ; les quatre zéros sont le trou.

## L'éditeur de liens

Il fait trois gestes : **placer** les fichiers objets l'un après l'autre, **résoudre** chaque nom attendu en trouvant sa
définition, **corriger** les octets visés par les relocations. S'il manque une définition, ou s'il y en a deux :

```text
principal.c:(.text+0xe): undefined reference to `mesurer'
message.c:(.text+0x12): multiple definition of `mesurer'; message.o:message.c:(.text+0x12): first defined here
```

Le message donne un nom et une position, rarement un numéro de ligne : à cette étape, il n'y a plus de C. L'éditeur de liens ne
connaît que des **noms**, pas des types. Un fichier qui définit `mesurer` avec deux paramètres sans inclure l'en-tête se relie
sans une plainte, et calcule n'importe quoi. C'est pour cela que `message.c` inclut son propre en-tête.

## Le calcul d'une adresse

Sur le P8, une adresse tient sur un octet, et la formule est directe : **octet corrigé = adresse finale du symbole + ajout**, où
l'**ajout** est l'octet laissé dans le trou. Un module est posé à l'adresse 40, son étiquette `table` est à la position 6 :
l'adresse finale est 40 + 6 = 46. Pour `LIRE r0, [table + 2]`, l'ajout vaut 2, et l'octet corrigé 46 + 2 = 48.

Sur x86-64, l'adresse d'un `call` est **relative** : c'est l'écart entre l'instruction suivante et la cible. On calcule donc
symbole + ajout − position du trou. Dans `prog`, `mesurer` est à 0x114f, le trou à 0x1137, l'ajout vaut −4 (la taille du trou,
que `rip` a déjà dépassé) : 0x114f − 4 − 0x1137 = 0x14. Et `objdump -d prog` montre bien :

```text
    1136:  e8 14 00 00 00   call 114f <mesurer>
```

## Lire un fichier d'octets en C

Pour le P8, l'équipe a défini un format bien plus petit qu'ELF, le **P8O** : une signature, trois tailles, le code, la table des
symboles, la table des relocations. Les idées sont les mêmes. Voici ce qu'il te faut pour le lire :

- `<string.h>`, vu à l'étape 5, donne aussi `memset(p, 0, n)`, qui met n octets à zéro, et `memcmp(a, b, n)`, qui vaut 0 si n
  octets sont égaux. `strcpy(vers, depuis)` copie une chaîne, zéro final compris. Aucune ne vérifie la place : c'est à toi de
  le faire.
- Une fonction peut rendre une struct entière : `return s;` en donne une copie à l'appelant.
- `memset(&p, 0, sizeof p)` remet à zéro toute une struct, pointeurs compris.
