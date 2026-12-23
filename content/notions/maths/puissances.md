---
title: Puissances et racines
level: 1
kind: procedural
minutes: 12
summary: Les puissances comme multiplications répétées, leurs règles de calcul, 2¹⁰ ≈ 1 000, le doublement, la racine carrée, la notation scientifique et la limite des entiers en PHP.
seeAlso: [maths.logarithmes, maths.nombres]
---
## Une multiplication répétée

`2⁵ = 2 × 2 × 2 × 2 × 2 = 32` : 2 est la **base**, 5 l'**exposant**. Par convention `a⁰ = 1` et `a¹ = a`. En
PHP : `2 ** 5` ou `pow(2, 5)`.

Attention : `−3²` vaut `−9` (la puissance passe avant le signe), alors que `(−3)²` vaut 9.

## Les règles de calcul

| Règle | Exemple |
|---|---|
| aᵐ × aⁿ = aᵐ⁺ⁿ | 2³ × 2⁴ = 2⁷ = 128 |
| aᵐ / aⁿ = aᵐ⁻ⁿ | 10⁶ / 10² = 10⁴ |
| (aᵐ)ⁿ = aᵐˣⁿ | (2³)² = 2⁶ = 64 |
| (a × b)ⁿ = aⁿ × bⁿ | 6² = 2² × 3² = 36 |

Il n'existe **aucune** règle pour `aᵐ + aⁿ` : 2³ + 2³ = 16 = 2⁴, pas 2⁶.

## Les puissances de 2, à connaître par cœur

2¹⁰ = 1 024, à peu près **mille**. Donc 2²⁰ ≈ un million, 2³⁰ ≈ un milliard, 2⁴⁰ ≈ mille milliards. Ces
repères permettent d'estimer de tête : 2³⁵ = 2⁵ × 2³⁰ ≈ 32 milliards.

Une quantité qui **double** à chaque étape vaut `départ × 2ⁿ` après n étapes : elle explose. Une rumeur que chaque
personne transmet, le lendemain, à 2 nouvelles personnes : le nombre de nouvelles personnes double chaque jour,
et la rumeur touche plus d'un million de personnes en 20 jours.

## La racine carrée

La racine carrée de x, notée √x, est le nombre positif dont le carré vaut x : √49 = 7, car 7² = 49. Elle défait
le carré. Les carrés parfaits 1, 4, 9, 16, 25… ont une racine entière ; √50 ≈ 7,07 est comprise entre 7 et 8.

`sqrt()` en PHP renvoie un nombre à virgule. Pour une racine **entière**, on vérifie le résultat avec des
entiers, car un nombre à virgule peut tomber juste à côté pour de très grandes valeurs.

## La notation scientifique

3 500 000 s'écrit `3,5 × 10⁶` : un nombre entre 1 et 10, multiplié par une puissance de 10. PHP l'affiche ainsi
pour les très grands nombres à virgule : `1.8446744073709552E+19` vaut environ 1,8 × 10¹⁹.

## La limite des entiers en PHP

Un entier PHP tient sur 64 bits : le plus grand est `PHP_INT_MAX = 2⁶³ − 1 ≈ 9,2 × 10¹⁸`. Au-delà, PHP passe
silencieusement à un nombre à virgule, **approché** : `PHP_INT_MAX + 1` n'est plus un entier exact.
