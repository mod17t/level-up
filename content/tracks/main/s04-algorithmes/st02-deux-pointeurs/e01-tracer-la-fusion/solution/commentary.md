| Tour | `$a[$i]` | `$b[$j]` | Ajouté | `$i` | `$j` |
|---|---|---|---|---|---|
| 1 | 2 | 3 | 2 | 1 | 0 |
| 2 | 5 | 3 | 3 | 1 | 1 |
| 3 | 5 | 4 | 4 | 1 | 2 |
| 4 | 5 | 10 | 5 | 2 | 2 |
| 5 | 9 | 10 | 9 | 3 | 2 |

Au 6ᵉ tour, `$i` vaut 3 = `count($a)` : la boucle s'arrête. **10 et 12 sont perdus** : il manque les deux boucles
qui vident le reste de chaque liste. C'est le bug classique de la fusion.
