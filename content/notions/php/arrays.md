---
title: Les tableaux PHP
level: 1
kind: procedural
minutes: 5
summary: Un seul type pour les listes et les dictionnaires, ordonné, avec des clés entières ou chaînes.
seeAlso: [algo.hashing, algo.sorting]
---
## Liste ou dictionnaire : le même type

```php
$plates = ['AB-123-CD', 'EF-456-GH'];          // liste : clés 0, 1
$mileage = ['AB-123-CD' => 41200, 'EF-456-GH' => 8700]; // associatif
```

Un tableau PHP est une **table de hachage ordonnée** : il garde l'ordre d'insertion, et l'accès par clé est en
temps constant en moyenne.

## Les gestes de base

```php
$mileage['IJ-789-KL'] = 120;          // ajouter ou remplacer
isset($mileage['XX']);                // la clé existe-t-elle (et n'est pas null) ?
array_key_exists('XX', $mileage);     // existe-t-elle, même avec la valeur null ?
$mileage['XX'] ??= 0;                 // valeur par défaut si absente
foreach ($mileage as $plate => $km) { /* … */ }
count($mileage);
```

## Les pièges

- Les clés `"12"` (chaîne numérique) deviennent l'entier `12`. `'012'` reste une chaîne.
- `$a[] = …` ajoute après la plus grande clé entière.
- Les tableaux sont **copiés à l'affectation** (copie paresseuse : seulement si on modifie la copie).
- `array_merge` renumérote les clés entières ; `+` garde les clés de gauche.

## À retenir

- Un tableau associatif, c'est ton dictionnaire : accès par clé en O(1).
- `??=` pour initialiser un compteur proprement.
