---
title: Les nombres et les opérations
level: 1
kind: procedural
minutes: 12
summary: L'ordre des opérations, les nombres négatifs, la division entière et son reste, les arrondis, la valeur absolue et les pièges des nombres à virgule en PHP.
seeAlso: [maths.fractions-pourcentages, maths.puissances]
---
## L'ordre des opérations

Dans `2 + 3 × 4`, on fait d'abord la multiplication : `2 + 12 = 14`, pas `5 × 4 = 20`. L'ordre :

1. ce qui est entre **parenthèses** ;
2. les **puissances** ;
3. **multiplications et divisions**, de gauche à droite ;
4. **additions et soustractions**, de gauche à droite.

PHP suit les mêmes règles. Dans le doute, des parenthèses rendent l'intention lisible : `($a + $b) / 2`.

## Les nombres négatifs

- Soustraire un négatif revient à ajouter : `5 − (−3) = 8`.
- Pour multiplier ou diviser : deux signes identiques donnent un résultat positif, deux signes différents un
  résultat négatif. `(−4) × (−2) = 8`, `(−4) × 2 = −8`.
- La **valeur absolue** `|x|` enlève le signe : la distance entre deux scores a et b est `|a − b|`, `abs()` en
  PHP.

## Division entière et reste

Diviser 17 équipes en groupes de 5 : 3 groupes complets (le **quotient**) et 2 équipes de reste. Toujours :

```text
dividende = diviseur × quotient + reste, avec 0 ≤ reste < diviseur
17 = 5 × 3 + 2
```

En PHP : `intdiv(17, 5)` vaut 3 et `17 % 5` vaut 2. Le reste sert partout : `$n % 2 === 0` teste la parité,
`$i % 7` revient à 0 tous les 7 tours (jours de la semaine, rotation).

Attention : avec un dividende négatif, `%` en PHP garde le signe du dividende (`-7 % 3` vaut `-1`).

## Arrondir

- `round(2.5)` donne 3 (au plus proche), `round(3.14159, 2)` donne 3.14 ;
- `floor(2.9)` donne 2 (vers le bas), `ceil(2.1)` donne 3 (vers le haut).

Choisir l'arrondi est une **décision métier** : pour savoir combien de minibus de 8 places emmènent 20 joueurs,
on arrondit vers le haut (3 minibus), jamais au plus proche.

Entre entiers positifs, l'arrondi vers le haut se calcule sans nombre à virgule : `intdiv(a + b − 1, b)`.

## Les nombres à virgule sont approchés

L'ordinateur range les nombres à virgule en binaire, où 0,1 ne tombe pas juste :

```php
var_dump(0.1 + 0.2 == 0.3); // bool(false)
```

D'où deux règles : **compter l'argent en centimes entiers** (1 999 centimes plutôt que 19,99 €), et ne jamais
comparer deux nombres à virgule avec `==`.
