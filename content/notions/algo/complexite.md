---
title: Estimer le coût d'un algorithme
level: 2
kind: conceptual
minutes: 5
summary: "Compter combien d'opérations ton code fait quand les données grossissent : O(n), O(n²), O(n log n)."
seeAlso: [algo.hashing, algo.sorting]
---
## Un problème d'abord

Ce code cherche les identifiants d'événements en double. Il marche parfaitement sur 100 événements. Sur un vrai
site Vigie (200 000 événements par jour), il tourne plusieurs minutes :

```php
$dup = [];
foreach ($ids as $i => $id) {
    foreach ($ids as $j => $other) {
        if ($i !== $j && $id === $other) { $dup[$id] = true; }
    }
}
```

## Compter les tours de boucle

Pour `n` événements, la boucle intérieure tourne `n` fois **pour chaque** tour de la boucle extérieure : `n × n`
comparaisons. Avec 200 000 événements, c'est 40 milliards. On note ce coût **O(n²)** : quand `n` double, le temps
est multiplié par quatre.

| Coût | Exemple | 1 000 éléments | 1 000 000 éléments |
|---|---|---|---|
| O(1) | `isset($seen[$id])` | 1 | 1 |
| O(n) | une boucle sur le tableau | 1 000 | 1 000 000 |
| O(n log n) | `sort($ids)` | ≈ 10 000 | ≈ 20 000 000 |
| O(n²) | deux boucles imbriquées | 1 000 000 | 1 000 000 000 000 |

## Les coûts cachés

Certaines fonctions PHP font une boucle à ta place. `in_array($id, $list)` parcourt toute la liste : dans une
boucle, c'est du O(n²) déguisé. `isset($seen[$id])` est en O(1) : la clé est retrouvée par **hachage**.

## À retenir

- Compte les boucles imbriquées, y compris celles cachées dans les fonctions (`in_array`, `array_search`,
  `array_unique` dans une boucle…).
- Pour « ai-je déjà vu cet élément ? », un tableau associatif (`isset`) plutôt qu'une recherche dans une liste.
- Teste toujours sur un volume réaliste : un O(n²) est invisible sur 100 éléments.
