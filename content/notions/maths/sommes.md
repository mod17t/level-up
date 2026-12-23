---
title: Sommes et suites
level: 1
kind: conceptual
minutes: 14
summary: Les suites arithmétiques et géométriques, la notation Σ, la somme 1 + 2 + … + n = n(n + 1)/2, la somme des puissances de 2, et compter les tours de boucles imbriquées.
seeAlso: [maths.fonctions, maths.puissances, algo.complexite]
---
## Un problème pour commencer

Dans un championnat, chacune des 20 équipes rencontre une fois chacune des autres. Combien de matchs faut-il
organiser ? Essaie avant de lire la suite.

## Les suites

Une **suite** est une liste de nombres numérotés : u₁, u₂, u₃…

- **arithmétique** : on ajoute toujours la même **raison** r. 5, 8, 11, 14… (r = 3). Le terme numéro n vaut
  `u₁ + (n − 1) × r`.
- **géométrique** : on multiplie toujours par la même raison q. 3, 6, 12, 24… (q = 2). Le terme numéro n vaut
  `u₁ × qⁿ⁻¹`.

## La notation Σ

`Σ` (la lettre grecque sigma) veut dire « somme ». On la lit comme une boucle :

```text
  n
  Σ  i    =  1 + 2 + 3 + … + n
 i=1
```

« Pour i allant de 1 à n, additionne i. » En PHP : une boucle `for` qui ajoute à un total.

## La somme 1 + 2 + … + n

Écris la somme deux fois, l'une à l'envers sous l'autre :

```text
  1   +   2   + … + (n−1) +   n
  n   + (n−1) + … +   2   +   1
```

Chaque colonne fait n + 1, et il y a n colonnes : le double de la somme vaut n(n + 1). Donc

```text
1 + 2 + … + n = n(n + 1) / 2
```

Avec n = 100 : 5 050, calculé sans boucle.

## Compter les paires

Pour le championnat : chacune des 20 équipes joue 19 matchs, ce qui fait 20 × 19 = 380, mais chaque match est
compté deux fois (une fois par équipe). Il y en a donc 380 / 2 = **190**. En général, il y a
`n(n − 1) / 2` paires parmi n objets, soit 0 + 1 + … + (n − 1).

## La somme des puissances de 2

```text
1 + 2 + 4 + … + 2ᵏ⁻¹ = 2ᵏ − 1
```

Chaque terme est plus grand que tous les précédents réunis. Pour une somme arithmétique quelconque : nombre de
termes × (premier + dernier) / 2.

## Compter les tours d'une boucle

```php
for ($i = 0; $i < $n; $i++) {
    for ($j = 0; $j < $i; $j++) {
        // un tour
    }
}
```

La boucle intérieure fait 0 tour, puis 1, puis 2… puis n − 1 : en tout n(n − 1)/2 tours, environ n²/2. C'est
la raison pour laquelle deux boucles imbriquées coûtent de l'ordre de n², même quand la seconde ne parcourt
qu'une partie du tableau.
