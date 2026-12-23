---
title: Trier selon plusieurs critères
level: 1
kind: procedural
minutes: 4
summary: Trier en O(n log n) avec une fonction de comparaison qui départage les égalités.
seeAlso: [php.arrays, algo.hashing]
---
## Les fonctions de tri de PHP

| Fonction | Trie par | Garde les clés |
|---|---|---|
| `sort` / `rsort` | valeur | non |
| `asort` / `arsort` | valeur | oui |
| `ksort` / `krsort` | clé | oui |
| `usort`, `uasort`, `uksort` | ta fonction | `uasort`, `uksort` : oui |

Toutes trient **en place** et coûtent `O(n log n)`. Depuis PHP 8.0, le tri est **stable** : deux éléments égaux
gardent leur ordre d'origine.

## Plusieurs critères

L'opérateur `<=>` renvoie -1, 0 ou 1. On enchaîne les critères avec `?:` : le second ne compte que si le premier
est à égalité.

```php
uasort($vehicles, fn (array $a, array $b) =>
    $b['mileage'] <=> $a['mileage']      // kilométrage décroissant
    ?: $a['plate'] <=> $b['plate']       // puis immatriculation croissante
);
```

## Les pièges

- `arsort` seul ne départage pas les égalités selon la clé : il faut le dire explicitement.
- Sur un tableau associatif, `usort` **perd les clés** ; c'est `uasort` (par valeur) ou `uksort` (par clé).
- `<=>` entre chaînes numériques compare des nombres : `'10' <=> '9'` vaut 1.

## À retenir

- Trier = `O(n log n)`. Prendre les `k` premiers ensuite : `array_slice`.
- Plusieurs critères : `<=>` enchaînés avec `?:`.
