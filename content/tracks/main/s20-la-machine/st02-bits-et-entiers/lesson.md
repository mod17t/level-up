## Le pont avec Java

Java compile ton code pour une machine imaginaire, la JVM, qui surveille tout pendant l'exécution. Le **C** est traduit
directement en instructions de ton processeur, sans personne entre les deux. Les accolades, les `if`, les `for`, les
`while`, `%`, `&&` et `||` s'écrivent comme en Java. Mais il n'y a ni classes, ni exceptions, ni ramasse-miettes, et une
erreur de calcul ne prévient pas. Un programme C est un ensemble de **fonctions** ; l'exécution commence par celle qui
s'appelle `main`.

## Un premier programme

```c
#include <stdio.h>

int carre(int n) {
    return n * n;
}

int main(void) {
    int cote = 7;
    printf("%d x %d = %d\n", cote, cote, carre(cote));
    return 0;
}
```

- `#include <stdio.h>` annonce les fonctions d'entrée-sortie, dont `printf`. Sans cette ligne, gcc ne connaît pas
  `printf`.
- Une fonction donne le type rendu, son nom, ses paramètres. `void` entre les parenthèses veut dire « aucun paramètre » ;
  à la place du type rendu, il veut dire « ne rend rien ».
- `printf` affiche un texte ; chaque `%d` est remplacé par l'argument suivant, un `int`. `\n` va à la ligne.
- `return 0` dans `main` annonce au système que tout s'est bien passé.

On le range dans `carre.c`, on le compile, puis on lance le binaire obtenu, qui affiche `7 x 7 = 49` :

```shell
gcc -std=gnu17 -Wall -Wextra carre.c -o carre
./carre
```

`-std=gnu17` choisit la version du langage, `-Wall -Wextra` demandent les avertissements, `-o carre` nomme le fichier
produit. Une **erreur** arrête la compilation. Un **avertissement** ne l'arrête pas : le code est du C valable, mais gcc y
voit une faute probable. Les plus fréquents : `if (n = 0)`, qui range 0 dans `n` au lieu de comparer, et une variable
locale lue avant d'avoir reçu une valeur. Java refuse les deux ; en C, le programme tourne, et la variable contient
n'importe quoi. Vise zéro avertissement.

Trois différences utiles : une comparaison vaut 1 si elle est vraie, 0 sinon, et un `if` prend tout nombre non nul pour
vrai ; le type `bool`, avec `true` et `false`, vient de `<stdbool.h>` ; entre deux entiers, `/` coupe vers zéro (`17 / 5`
vaut 3, `-7 / 2` vaut -3) et `%` donne le reste.

## Plusieurs fichiers : l'en-tête

gcc lit chaque fichier de haut en bas : une fonction doit être annoncée avant d'être appelée. On écrit donc les annonces
(les **déclarations**) dans un fichier `.h`, l'**en-tête**, et le corps des fonctions (les **définitions**) dans un `.c`.

```c
#ifndef PLAQUETTE_H
#define PLAQUETTE_H

int puces_bonnes(int puces, int rebuts);

#endif
```

`#include "plaquette.h"` recopie ce fichier à cet endroit ; les guillemets cherchent dans ton dossier, les chevrons `<…>`
dans ceux du système. Un même en-tête peut arriver deux fois, par deux chemins. Les trois lignes en `#` sont la **garde
d'inclusion** : « si `PLAQUETTE_H` n'est pas défini, définis-le et garde ce qui suit, jusqu'à `#endif` ». La seconde copie
est sautée. Pour compiler, on donne tous les `.c`, jamais les `.h` :
`gcc -Wall -Wextra programme.c plaquette.c -o programme`.

## Des types à la taille connue

Le C ne fixe pas la taille d'un `int` : avec gcc sur x86-64, c'est 32 bits. Quand la taille compte, on prend les types de
`<stdint.h>` :

| Type | Bits | Valeurs | printf |
|---|---|---|---|
| `uint8_t` / `int8_t` | 8 | 0 à 255 / −128 à 127 | `%u` / `%d` |
| `uint32_t` / `int32_t` | 32 | 0 à 4 294 967 295 / environ ± 2,1 milliards | `%u` / `%d` |
| `uint64_t` / `int64_t` | 64 | 0 à 2⁶⁴ − 1 / −2⁶³ à 2⁶³ − 1 | `%lu` / `%ld` |

`u` veut dire *unsigned*, **non signé** : jamais négatif. `unsigned` seul est un `int` non signé, et `1u` est le nombre 1
de ce type. Les bornes ont un nom : `INT32_MIN`, `INT32_MAX`, `UINT32_MAX`, `INT64_MAX`… (`<stdint.h>`).

## L'hexadécimal

Quatre bits forment 16 motifs : un chiffre **hexadécimal** en désigne un, de `0` à `9`, puis `A` = 10, `B` = 11, `C` = 12,
`D` = 13, `E` = 14, `F` = 15. On découpe donc un octet en deux paquets de 4 bits : `1100 0110` s'écrit `0xC6`, car 1100
vaut 8 + 4 = 12, soit C, et 0110 vaut 4 + 2 = 6. En valeur : 12 × 16 + 6 = 198. Un entier de 32 bits a 8 chiffres :
`printf("%08X\n", n)` les écrit tous, zéros de gauche compris.

## Lire et écrire un champ

L'octet `1100 0110` (`0xC6`) range un champ de 3 bits à partir du bit 2 : c'est le `001` de `110·001·10`. Pour le **lire** :
décaler (`0xC6 >> 2` donne `110001`), puis ne garder que 3 bits avec le masque `111` (`& 7`) : il reste `001`, soit 1. Le
masque de k bits à 1 vaut 2ᵏ − 1 : `(1u << 3) - 1` donne 7. Pour y **écrire** 5 (`101`) sans toucher au reste : effacer le
champ avec `& ~(7u << 2)`, qui donne `110·000·10`, puis poser `5u << 2` avec `|`, ce qui donne `110·101·10`.

Décale des `uint32_t` : leurs bits n'ont pas de signe. Décaler un entier de 32 bits de 32 rangs ou plus n'a aucun résultat
promis en C, même en non signé.

## Les nombres négatifs

Avec 4 bits lus en non signé, les poids sont 8, 4, 2, 1. En signé, le bit le plus haut compte pour **−8**, les autres ne
changent pas :

| Bits | Non signé | Signé |
|---|---|---|
| `0111` | 4 + 2 + 1 = 7 | 7 |
| `1000` | 8 | −8 |
| `1101` | 8 + 4 + 1 = 13 | −8 + 4 + 1 = −3 |
| `1111` | 15 | −8 + 7 = −1 |

C'est le **complément à deux**. Pour l'opposé, on inverse tous les bits et on ajoute 1 : 3 est `0011`, `~` donne `1100`,
plus 1 donne `1101`, soit −3. Sur 8 bits, le poids le plus haut est −128 : `0xC6` vaut −128 + 64 + 4 + 2 = −58, et `0xFF`
vaut −1. Un champ signé de 4 bits recopié dans 8 bits garde sa valeur si on répète son bit de signe à gauche : `1101`
devient `1111 1101`, qui vaut −128 + 125 = −3.

## Déborder

En **non signé**, on revient à 0 après le plus grand : sur 8 bits, 200 + 100 = 300, et 300 − 256 = 44. Le C le garantit.
En **signé**, dépasser est un **comportement indéfini** : le C ne promet plus rien. Avec `x` = `INT32_MAX`, ici, gcc sans
contrôle affiche −2147483648 pour `x + 1`, et pourtant 1 (vrai) pour `x + 1 > x` : il a supposé que le dépassement
n'arrive jamais. On vérifie donc **avant** de calculer. Si la limite est 127 et que `a` vaut 100, il reste 27 : ajouter 50
ne tiendra pas, et la soustraction 127 − 100, elle, ne déborde pas. Méfie-toi aussi de `INT32_MIN`, dont l'opposé n'existe
pas.

## Les conversions silencieuses

- Dans un calcul, un type plus petit que `int` devient d'abord un `int` : avec deux `uint8_t`, 200 + 100 vaut 300. Rangé
  dans un `uint8_t`, il ne garde que ses 8 bits du bas : 44.
- Entre `int32_t` et `uint32_t`, le signé devient non signé, modulo 2³² : `-1 < 1u` est **faux**, car −1 devient
  4 294 967 295. `-Wextra` prévient.
- `(int32_t) n` ou `(int8_t) n` convertit : avec gcc, mêmes bits, relus en signé. `(int8_t) 0xFF` vaut −1.
- `>>` sur un négatif recopie le bit de signe avec gcc : `-7 >> 1` vaut −4, alors que `-7 / 2` vaut −3.

## Ce que surveille la plateforme

Tes exercices sont compilés avec `-fsanitize=address,undefined`. **UBSan** arrête le test au premier calcul indéfini, avec
la ligne et la raison : « débordement d'un entier signé, 2147483647 + 1 ne tient pas dans un « int » ». **ASan** surveille
la mémoire ; il servira dès l'étape 3, avec les tableaux. Ni l'un ni l'autre ne signale un débordement non signé ou une conversion :
c'est du C permis. Le `main` est dans les tests : n'en écris pas.
