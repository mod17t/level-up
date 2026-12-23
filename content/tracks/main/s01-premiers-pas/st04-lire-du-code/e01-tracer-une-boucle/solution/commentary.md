| tour | `$r` | `$streak` | `$best` |
|---|---|---|---|
| 1 | V | 1 | 1 |
| 2 | N | 0 | 1 |
| 3 | V | 1 | 1 |
| 4 | V | 2 | 2 |
| 5 | D | 0 | 2 |
| 6 | V | 1 | 2 |

La meilleure série vaut 2, la série en cours à la fin vaut 1 : le code affiche `2 1`. Remarque que `$best` n'est
mis à jour que sur une victoire : sur une défaite, il garde sa valeur.
