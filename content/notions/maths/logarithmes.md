---
title: Les logarithmes
level: 1
kind: conceptual
minutes: 12
summary: Le logarithme comme nombre de divisions par 2 (ou par 10), son lien avec les puissances, le nombre de chiffres d'un entier, et pourquoi log₂ n reste petit même quand n est énorme.
seeAlso: [maths.puissances, maths.fonctions]
---
## Un problème pour commencer

Un tournoi à élimination directe réunit 64 équipes : chaque match élimine le perdant, les gagnants passent au
tour suivant. Combien de tours avant d'avoir un vainqueur ? Et avec un million d'équipes ?

## Combien de fois diviser par 2 ?

Chaque tour divise le nombre d'équipes par 2 : 64 → 32 → 16 → 8 → 4 → 2 → 1. Six tours. Le **logarithme en
base 2** de 64, noté log₂ 64, vaut 6 : c'est le nombre de fois qu'on peut diviser 64 par 2 avant d'arriver à 1.

C'est l'opération inverse de la puissance : `2⁶ = 64`, donc `log₂ 64 = 6`. Plus généralement,
`2ᵏ = n` équivaut à `k = log₂ n`.

## Il grandit très lentement

| n | 8 | 1 024 | un million | un milliard |
|---|---|---|---|---|
| log₂ n | 3 | 10 | ≈ 20 | ≈ 30 |

Multiplier n par 1 000 ajoute seulement 10 au logarithme. C'est pour cela qu'un algorithme qui divise son
problème par deux à chaque étape reste rapide sur des volumes énormes : la recherche binaire de la saison 4 en
est le premier exemple.

## Quand n n'est pas une puissance de 2

Avec 50 équipes, il faut 6 tours, car 2⁵ = 32 < 50 ≤ 64 = 2⁶ : log₂ 50 ≈ 5,6, et on **arrondit vers le haut**.
Il manque 14 équipes pour remplir un tableau de 64 : 14 équipes sont exemptées du premier tour.

## La base 10 et le nombre de chiffres

log₁₀ n compte les divisions par 10. Un entier n ≥ 1 s'écrit avec `⌊log₁₀ n⌋ + 1` chiffres : 999 a 3 chiffres,
1 000 en a 4. De même, n s'écrit en binaire avec `⌊log₂ n⌋ + 1` chiffres (bits).

## En PHP

`log($x, 2)` et `log10($x)` renvoient des nombres à virgule **approchés**. Près d'une puissance exacte, le
résultat peut tomber juste à côté et l'arrondi se tromper d'une unité. Pour un résultat entier sûr, on divise
(ou on multiplie) avec des entiers, dans une boucle.

## Une règle utile

`log(a × b) = log a + log b` : le logarithme transforme les multiplications en additions. Doubler n ajoute
exactement 1 à log₂ n.
