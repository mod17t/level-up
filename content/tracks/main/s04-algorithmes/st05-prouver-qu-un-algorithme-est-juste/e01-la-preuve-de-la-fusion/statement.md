## Exemple commenté : prouver la fusion de deux flux

Tu as écrit cette fusion à l'étape 2. Voici sa preuve, en trois phrases.

```php
/** @param list<int> $a triée @param list<int> $b triée @return list<int> triée */
function merge(array $a, array $b): array
{
    $i = $j = 0;
    $out = [];
    // Invariant : $out contient, triés, les $i premiers de $a et les $j premiers de $b,
    // et ce sont les plus petits de tous les éléments (aucun élément restant n'est plus petit).
    while ($i < count($a) && $j < count($b)) {
        if ($a[$i] <= $b[$j]) {
            $out[] = $a[$i++];
        } else {
            $out[] = $b[$j++];
        }
    }
    while ($i < count($a)) { $out[] = $a[$i++]; }
    while ($j < count($b)) { $out[] = $b[$j++]; }
    return $out;
}
```

1. **Invariant** : « `$out` contient, triés, les éléments déjà pris, et ce sont les plus petits ». Il est vrai au
   départ, et chaque tour ajoute le plus petit des éléments restants, à la fin de `$out`.
2. **Terminaison** : le nombre d'éléments restants, `count($a) - $i + count($b) - $j`, diminue de 1 à chaque tour
   et ne descend pas sous 0.
3. **Sortie** : l'une des listes est épuisée ; le reste de l'autre est trié et ne contient rien de plus petit que
   `$out` : on le recopie.

Les questions vérifient chaque morceau de la preuve.
