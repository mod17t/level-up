| tour | lo | hi | mid | `$a[$mid]` | décision |
|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 17 | 17 < 25 : `lo = 4` |
| 2 | 4 | 6 | 5 | 31 | 31 > 25 : `hi = 4` |
| 3 | 4 | 4 | 4 | 25 | trouvé |

Trois tours pour sept éléments ; une recherche linéaire en aurait fait cinq. Sur un million d'éléments, la recherche
binaire en fait au plus vingt.
