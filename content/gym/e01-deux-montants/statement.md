## Deux montants pour un total

Un conducteur déclare avoir payé **deux** tickets de péage pour un total donné, sans dire lesquels. Retrouve-les
dans la liste de ses tickets (montants en centimes).

- `Pair::find(array $amounts, int $total): ?array` renvoie les **positions** `[i, j]` (avec `i < j`) de deux
  tickets dont la somme vaut `$total`, ou `null` s'il n'y en a pas.
- S'il existe plusieurs paires, renvoie celle dont le **second** ticket arrive le plus tôt (le plus petit `j`) ;
  à `j` égal, le plus petit `i`.
- Jusqu'à 100 000 tickets.

```php
Pair::find([450, 1270, 380, 890], 1340); // [0, 3] : 450 + 890
Pair::find([500, 500], 1000);            // [0, 1]
Pair::find([500], 1000);                 // null
```
