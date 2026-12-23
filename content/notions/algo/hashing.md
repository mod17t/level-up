---
title: Le hachage pour compter et retrouver
level: 2
kind: conceptual
minutes: 4
summary: Une table de hachage retrouve une clé en temps constant ; compter n éléments ne coûte qu'un passage.
seeAlso: [php.arrays, algo.sorting]
---
## Le problème

Compter les événements de chaque caméra. Approche naïve : pour chaque caméra distincte, reparcourir tous les
événements. Avec `n` événements et `k` caméras, c'est `O(n × k)` : 1 million d'événements et 5 000 caméras font
5 milliards d'opérations.

## L'idée

Une **table de hachage** transforme la clé (`'CAM-07'`) en position dans un tableau interne. Retrouver ou mettre
à jour une clé coûte `O(1)` en moyenne, quel que soit le nombre de clés.

```php
$counts = [];
foreach ($events as $e) {
    $counts[$e['camera']] = ($counts[$e['camera']] ?? 0) + 1;
}
```

Un seul passage : `O(n)`. En PHP, le tableau associatif **est** une table de hachage.

## Quand y penser

- « Combien de fois… », « est-ce que j'ai déjà vu… », « regrouper par… » : un dictionnaire.
- Détecter un doublon : un ensemble (clés d'un tableau, valeur `true`).
- Le prix : de la mémoire en plus, proportionnelle au nombre de clés distinctes.

## À retenir

- Compter, dédoublonner, regrouper : un passage + une table de hachage.
- `O(n × k)` → `O(n)`.
