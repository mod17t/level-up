---
title: La recherche binaire
level: 2
kind: procedural
minutes: 5
summary: Chercher dans une liste triée en éliminant la moitié des candidats à chaque comparaison, en O(log n).
seeAlso: [algo.complexite, algo.sorting]
---
## L'idée

Pour trouver un mot dans un dictionnaire, on ne lit pas toutes les pages : on ouvre au milieu, on regarde si le mot
est avant ou après, et on recommence dans la bonne moitié. Sur une liste **triée**, chaque comparaison élimine la
moitié des candidats.

```php
$lo = 0;
$hi = count($a) - 1;
while ($lo <= $hi) {
    $mid = intdiv($lo + $hi, 2);
    if ($a[$mid] === $x) { return $mid; }
    if ($a[$mid] < $x) { $lo = $mid + 1; } else { $hi = $mid - 1; }
}
return -1;
```

## Chercher une borne plutôt qu'une valeur

Souvent, on ne cherche pas une valeur exacte mais « le dernier élément ≤ x » ou « le premier élément ≥ x ». On
retient alors le meilleur candidat trouvé et on continue de chercher du côté où un meilleur pourrait se trouver.

## Les pièges

- La liste doit être **triée** ; sinon le résultat est faux, sans erreur.
- Les bornes : `while ($lo <= $hi)`, `mid + 1` et `mid - 1`. Un seul décalage fait boucler à l'infini ou rater
  un élément. Teste toujours le premier, le dernier, et juste avant le premier.

## À retenir

- O(log n) : environ 20 tours pour un million d'éléments.
- Trier coûte O(n log n) : la recherche binaire est rentable quand on cherche **souvent** dans la même liste.
