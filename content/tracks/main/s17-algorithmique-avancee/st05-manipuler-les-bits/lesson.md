## Ce qui sert des saisons 15 et 16

Le backtracking (saison 15) essayait des sous-ensembles de colis ; la programmation dynamique (saison 16)
remplissait des tables indexées par des entiers. Cette étape range un **ensemble** dans un entier, pour
l'utiliser comme indice de table et pour le manipuler en une seule opération.

## Un entier, des bits

`44` s'écrit `0b101100` : les bits 2, 3 et 5 sont à 1 (le bit 0 est à droite). Python affiche l'écriture
binaire avec `bin(44)` et lit `0b101100` directement.

| Opération | Écriture | Avec `x = 0b101100` |
|---|---|---|
| Lire le bit `i` | `x >> i & 1` | bit 3 : `1` |
| Poser le bit `i` | `x \| (1 << i)` | bit 0 : `0b101101` |
| Effacer le bit `i` | `x & ~(1 << i)` | bit 5 : `0b1100` |
| Inverser le bit `i` | `x ^ (1 << i)` | bit 1 : `0b101110` |
| Isoler le bit à 1 le plus bas | `x & -x` | `0b100` |
| Effacer le bit à 1 le plus bas | `x & (x - 1)` | `0b101000` |
| Compter les bits à 1 | `x.bit_count()` | `3` |

Décaler à gauche de `k` multiplie par `2^k`, à droite divise (division entière).

**Priorités.** En Python, `<<` et `>>` passent avant `&`, qui passe avant `^`, puis `|`, et les comparaisons
viennent après : `x & 1 == 0` est lu `(x & 1) == 0`. En PHP, en C ou en Java, c'est l'inverse pour `==` !
Mets des parenthèses dès que tu mélanges.

**Les entiers de Python** n'ont pas de taille fixe. Un négatif se comporte comme une infinité de 1 à gauche :
`~x` vaut `-x - 1`, et `x & -x` marche grâce à cela. Pour simuler un octet ou un entier de 32 bits, on masque :
`~x & 0xFF`, `(a + b) & 0xFFFFFFFF`.

## Un ensemble dans un entier

Les droits d'un badge sont pris dans une liste fixe, par exemple `["quai", "tapis", "froid", "nuit"]`. Le
droit numéro `i` est présent si le bit `i` est à 1 : `{"quai", "froid"}` s'écrit `0b0101`.

| Ensembles | Masques |
|---|---|
| union | `a \| b` |
| intersection | `a & b` |
| différence | `a & ~b` |
| `a` inclus dans `b` | `a & b == a` |
| nombre d'éléments | `a.bit_count()` |

Une seule opération machine au lieu d'un parcours, et un masque est hachable et ordonnable : il peut servir
de clé de dict ou d'indice de liste.

Tous les sous-ensembles de `n` éléments : `for masque in range(1 << n)`, soit `2^n` valeurs. Tous les
sous-ensembles non vides d'un masque `m`, du plus grand au plus petit :

```python
s = m
while s:
    ...                     # s est un sous-ensemble non vide de m
    s = (s - 1) & m
```

`s - 1` efface le bit le plus bas et pose tous ceux en dessous ; `& m` ne garde que les bits de `m`.

## Le XOR

`a ^ a == 0`, `a ^ 0 == a`, dans n'importe quel ordre. Dans une liste où chaque valeur apparaît deux fois
sauf une, le XOR de tout donne cette valeur, en O(1) de mémoire.

## Une table indexée par des masques

Une tournée part du dépôt (arrêt 0), passe une fois par chacun des `n - 1` autres arrêts, et revient. Essayer
tous les ordres coûte `(n - 1)!` : 362 880 ordres pour 10 arrêts, près de 40 millions pour 12.

Mais pour continuer une tournée, seuls comptent **l'ensemble des arrêts déjà faits** et **l'arrêt où l'on
est** ; l'ordre dans lequel on les a faits n'importe plus. C'est l'état d'une programmation dynamique :

- `meilleur[masque][dernier]` = longueur du plus court chemin qui part du dépôt, visite exactement les arrêts
  de `masque`, et finit en `dernier` ;
- on l'étend vers chaque arrêt `suivant` absent du masque :
  `meilleur[masque | 1 << suivant][suivant]` ← `meilleur[masque][dernier] + distance[dernier][suivant]`.

`2^n × n` états, `n` transitions chacun : O(2^n × n²). Pour 10 arrêts, environ cent mille opérations. On
remplit par **masques croissants** : ajouter un arrêt fait grandir le masque, donc chaque état est complet
avant d'être étendu. Pour retrouver l'ordre, on garde comme d'habitude le choix qui a donné chaque case.

## Pour aller plus loin

L'arbre de Fenwick de l'étape 2 repose sur `i & -i` : la case `i` résume les `i & -i` valeurs qui se
terminent en `i`, et passer d'une case à la suivante se fait en ajoutant ou retirant ce bit.
