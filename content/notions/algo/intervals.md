---
title: Les intervalles qui se chevauchent
level: 2
kind: procedural
minutes: 5
summary: "Deux intervalles [a, b) et [c, d) se chevauchent si a < d et c < b ; trier par début permet de tout détecter en un passage."
seeAlso: [algo.sorting, algo.two-pointers]
---
## La condition

Une règle horaire de Vigie couvre `[start, end)` : de `start` inclus à `end` exclu, en minutes depuis minuit. Deux
règles `[a, b)` et `[c, d)` se chevauchent si :

```php
$a < $d && $c < $b
```

Les bornes sont **strictes** parce que `end` est exclu : `[480, 540)` (8 h-9 h) et `[540, 600)` (9 h-10 h) se
touchent sans se chevaucher.

## Trier, puis balayer

Comparer toutes les paires coûte O(n²). En triant par début, il suffit d'un passage :

```php
usort($rules, fn ($x, $y) => $x['start'] <=> $y['start']);
$groupEnd = PHP_INT_MIN;
foreach ($rules as $r) {
    if ($r['start'] < $groupEnd) {
        // $r chevauche une règle du groupe en cours
    } else {
        // nouveau groupe
    }
    $groupEnd = max($groupEnd, $r['end']);
}
```

`$groupEnd` est la fin la plus tardive du groupe en cours. Une règle qui commence avant elle chevauche forcément
la règle qui la porte (celle-ci a commencé avant, et finit après).

## À retenir

- Écris la condition de chevauchement une fois pour toutes, avec la bonne convention de bornes.
- Trier par début, garder la fin maximale : O(n log n) au lieu de O(n²).
- Cas limites : intervalles qui se touchent, identiques, inclus l'un dans l'autre.
