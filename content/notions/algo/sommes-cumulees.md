---
title: Les sommes cumulées
level: 2
kind: procedural
minutes: 5
summary: Précalculer les sommes des préfixes en O(n) pour répondre à chaque somme sur une plage en O(1).
seeAlso: [algo.hashing, algo.complexite]
---
## Un exemple

`$events[$m]` compte les événements de la minute `$m`. Pour répondre à des milliers de questions « combien entre
la minute `a` et la minute `b` ? », une boucle par question coûte O(n) à chaque fois. On précalcule une fois :

```php
$prefix = [0];                         // $prefix[$i] : somme des $i premières minutes
foreach ($events as $e) {
    $prefix[] = end($prefix) + $e;
}
// somme des minutes a à b incluses :
$total = $prefix[$b + 1] - $prefix[$a];
```

Le tableau a **une case de plus** que les données : `$prefix[0] = 0` évite tout cas particulier pour `a = 0`.

## Avec un tableau associatif

« Combien de plages consécutives totalisent exactement `k` ? » : une plage `(a, b]` totalise `k` quand
`prefix[b] - prefix[a] = k`. En parcourant les préfixes, on compte combien de préfixes précédents valent
`prefix courant - k` : un tableau associatif répond en O(1). Total : O(n) au lieu de O(n²).

## Le tableau des différences

L'idée inverse : pour ajouter `v` à toute une plage `[a, b]`, on écrit `+v` en `a` et `-v` en `b + 1`, puis une
seule somme cumulée à la fin reconstruit toutes les valeurs. Des milliers de plages, un seul passage.

## Les pièges

- L'indice décalé d'un : `prefix` a `n + 1` cases, la plage `[a, b]` se lit `prefix[b + 1] - prefix[a]`.
- Ne pas oublier le préfixe vide (`0`), compté une fois avant le premier élément.
- Avec des valeurs négatives, une fenêtre glissante ne marche plus ; les sommes cumulées, si.
