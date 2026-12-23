---
title: Les fonctions et leur croissance
level: 1
kind: conceptual
minutes: 14
summary: Une fonction comme une machine qui transforme une entrée en sortie, le tableau de valeurs, les fonctions affines, par morceaux, carrées, exponentielles et logarithmiques, et laquelle finit par dépasser les autres.
seeAlso: [maths.logarithmes, maths.sommes, algo.complexite]
---
## Un problème pour commencer

Trois formules de tarif pour un tournoi de n équipes : A coûte `100n` €, B coûte `n²` €, C coûte `2ⁿ` €. Pour
5 équipes, laquelle est la moins chère ? Et pour 50 ?

## Une machine à transformer

Une **fonction** associe à chaque entrée **une seule** sortie. `f(n) = 2n + 3` se lit « f de n égale deux n plus
trois » : f(0) = 3, f(1) = 5, f(10) = 23. En PHP, c'est exactement une fonction qui reçoit `$n` et renvoie un
nombre, sans rien changer d'autre.

Le **tableau de valeurs** est la meilleure façon de comprendre une fonction : on calcule la sortie pour quelques
entrées bien choisies, et on regarde comment elle évolue.

## Les familles à reconnaître

| Famille | Exemple | Quand n double… |
|---|---|---|
| constante | f(n) = 7 | rien ne change |
| logarithmique | f(n) = log₂ n | on ajoute 1 |
| affine (linéaire) | f(n) = 3n + 2 | elle double à peu près |
| carrée (quadratique) | f(n) = n² | elle est multipliée par 4 |
| exponentielle | f(n) = 2ⁿ | elle est élevée au carré |

Une fonction **affine** `f(n) = a × n + b` ajoute toujours la même quantité `a` (la **pente**) quand n augmente
de 1 ; `b` est la valeur de départ, f(0).

## Qui finit par gagner

Pour de petites valeurs, l'ordre peut surprendre : 100n est plus grand que n² tant que n < 100. Mais dès que n
grandit, l'ordre est toujours le même :

```text
log n  ≪  n  ≪  n log n  ≪  n²  ≪  2ⁿ
```

`n log n` veut dire n × log₂ n. Pour n = 1 024 : log₂ n = 10, donc n log n = 10 240, bien plus près de
n = 1 024 que de n² ≈ un million.

Le tarif A (100n) est le plus cher pour 5 équipes (500 € contre 25 € et 32 €), et C (2ⁿ) dépasse le million
d'euros dès 20 équipes. Les **constantes** (100, 2, 3…) décident des petites valeurs ; la **famille** décide des
grandes. C'est exactement l'idée de la notation O de la saison 4 : le coût d'un programme est une fonction de la
taille de ses données, et seule sa famille compte quand les données grossissent.

## Les fonctions par morceaux

Un tarif peut changer de règle selon les tranches : 5 € par joueur jusqu'à 10 joueurs, puis 4 € par joueur
supplémentaire. On l'écrit avec des conditions, en vérifiant les **frontières** (10 et 11 joueurs) : un tarif
honnête ne fait pas de saut quand on passe d'une tranche à la suivante.

## Partie entière et arrondi supérieur

`⌊x⌋` (partie entière, `floor`) et `⌈x⌉` (arrondi supérieur, `ceil`) sont aussi des fonctions : ⌊3,7⌋ = 3,
⌈3,2⌉ = 4, et ⌈3⌉ = 3. On les retrouve dès qu'une réponse doit être entière.
