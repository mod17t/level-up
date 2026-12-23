## Pourquoi c'est important

Quand deux listes sont **déjà triées**, on peut les parcourir ensemble en un seul passage, au lieu de tout
recommencer à chaque élément. C'est la technique des **deux pointeurs** : elle sert à fusionner, à comparer, à
trouver des éléments communs.

## Le principe

Deux indices, `$i` dans la liste A et `$j` dans la liste B. À chaque tour, on compare `A[$i]` et `B[$j]`, on prend
le plus petit, et on **n'avance que l'indice** de la liste où on l'a pris.

Exemple avec deux listes de prix triés, `A = [3, 8]` et `B = [5, 6, 9]` :

| tour | `$i` | `$j` | comparaison | on prend | résultat |
|---|---|---|---|---|---|
| 1 | 0 | 0 | 3 ≤ 5 | 3 (A) | [3] |
| 2 | 1 | 0 | 8 ≤ 5 ? non | 5 (B) | [3, 5] |
| 3 | 1 | 1 | 8 ≤ 6 ? non | 6 (B) | [3, 5, 6] |
| 4 | 1 | 2 | 8 ≤ 9 | 8 (A) | [3, 5, 6, 8] |

La boucle principale s'arrête quand **une** des deux listes est épuisée : il reste alors des éléments dans
l'autre (ici, 9). Il faut les ajouter à la fin. C'est l'oubli le plus fréquent.

```php
while ($i < count($a) && $j < count($b)) { /* comparer, prendre, avancer */ }
while ($i < count($a)) { $out[] = $a[$i++]; }   // le reste de A
while ($j < count($b)) { $out[] = $b[$j++]; }   // le reste de B
```

## Les égalités

À valeur égale, **laquelle prendre d'abord** ? `<=` prend celle de A, `<` celle de B. Le choix n'est pas anodin
quand le ticket impose une priorité : c'est un critère d'acceptation, pas un détail.

## Le coût

Chaque tour avance un indice : au total, autant de tours que d'éléments. La fusion est en **O(n)**, là où trier la
concaténation coûterait O(n log n).
