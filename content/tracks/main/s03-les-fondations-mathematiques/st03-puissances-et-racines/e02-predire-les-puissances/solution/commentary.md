| Code | Calcul | Affiché |
|---|---|---|
| `2 ** 10` | 2¹⁰ | 1024 |
| `10 ** 3 * 2` | la puissance d'abord : 1 000 × 2 | 2000 |
| `2 ** 3 ** 2` | 2 puissance (3² = 9) | 512 |
| `sqrt(81)` | 9.0, affiché sans décimale | 9 |
| `is_int(2 ** 62)` | 2⁶² ≤ 2⁶³ − 1 : reste un entier | bool(true) |
| `is_int(2 ** 63)` | 2⁶³ dépasse `PHP_INT_MAX` d'une unité | bool(false) |

La dernière ligne est la limite des entiers : un seul cran de plus, et le résultat devient un nombre à virgule.
