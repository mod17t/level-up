---
title: Manipuler les bits
level: 3
kind: procedural
minutes: 8
summary: Un entier est une suite de bits ; les opérateurs &, |, ^, ~, << et >> en font un petit ensemble compact, et un masque de n bits énumère les 2ⁿ sous-ensembles d'un ensemble.
seeAlso: [algo.complexite, algo.tabulation, algo.backtracking]
---
## Les opérateurs

| Opération | Écriture | Exemple (`x = 0b1011`) |
|---|---|---|
| Le bit `i` est-il à 1 ? | `x >> i & 1` ou `x & (1 << i)` | bit 2 : 0 |
| Mettre le bit `i` à 1 | `x \| (1 << i)` | `0b1111` |
| Mettre le bit `i` à 0 | `x & ~(1 << i)` | bit 0 : `0b1010` |
| Inverser le bit `i` | `x ^ (1 << i)` | bit 3 : `0b0011` |
| Le bit à 1 le plus bas | `x & -x` | `0b0001` |
| Effacer le bit à 1 le plus bas | `x & (x - 1)` | `0b1010` |
| Nombre de bits à 1 | `x.bit_count()` (ou `bin(x).count("1")`) | 3 |

Priorités : `<<` et `>>` passent avant `&`, qui passe avant `^`, qui passe avant `|` ; **les comparaisons
passent après** `&` en Python, mais mets des parenthèses : `x & 1 == 0` est lu `x & (1 == 0)` en C et en PHP.

## Les entiers de Python

Ils n'ont pas de taille fixe : `1 << 100` est un entier exact. Les négatifs se comportent comme une suite
infinie de 1 à gauche : `~x` vaut `-x - 1`, et `-1 & 0xFF` vaut 255. Pour simuler 32 bits, on masque avec
`& 0xFFFFFFFF`.

## Un ensemble dans un entier

Avec au plus une soixantaine d'éléments numérotés, un ensemble tient dans un entier : le bit `i` dit si
l'élément `i` en fait partie. Union `a | b`, intersection `a & b`, différence `a & ~b`, inclusion
`a & b == a`. Chacune coûte une seule instruction.

Tous les sous-ensembles de `n` éléments : `for masque in range(1 << n)`. Tous les sous-ensembles d'un masque
`m` :

```python
s = m
while s:
    ...           # s est un sous-ensemble non vide de m
    s = (s - 1) & m
```

## Les tables indexées par un masque

Quand l'état d'un problème est « l'ensemble des éléments déjà utilisés », la programmation dynamique indexe
la table par un masque. La tournée qui passe par `n` arrêts : `meilleur[masque][dernier]`, 2ⁿ × n états au
lieu des n! ordres possibles. Avec n = 12 : 49 152 états contre 479 millions d'ordres. On remplit la table
par masques croissants : un masque est toujours plus grand que ses sous-ensembles.

## Le XOR

`a ^ a == 0` et `a ^ 0 == a`, dans n'importe quel ordre : le XOR de toute une liste où chaque valeur apparaît
deux fois sauf une donne cette valeur, en O(1) de mémoire.
