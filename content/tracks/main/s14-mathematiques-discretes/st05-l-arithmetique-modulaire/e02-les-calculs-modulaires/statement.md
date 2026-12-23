## Ticket VOL-1142 · Les calculs modulaires

La bibliothèque de l'équipe sécurité doit fonctionner sans les raccourcis de Python : **n'utilise pas `pow`**
(ni à deux, ni à trois arguments), et n'élève pas à de grandes puissances avec `**`. `modulaire.py` contient
`pgcd(a, b)`. Écris :

- **`bezout(a, b)`** : pour `a, b >= 0` pas tous les deux nuls, un triplet `(g, u, v)` avec `g = pgcd(a, b)` et
  `a·u + b·v == g`. Sans récursion.
- **`inverse_modulaire(a, m)`** : pour `m >= 1`, l'entier `x` de `0` à `m - 1` tel que `a·x ≡ 1 (mod m)`, ou
  `None` s'il n'existe pas. `a` peut être négatif ou plus grand que `m`.
- **`puissance_modulaire(a, e, m)`** : `aᵉ mod m`, entre `0` et `m - 1`, pour `e >= 0` et `m >= 1`, en O(log e)
  multiplications. Les exposants vont jusqu'à 10¹⁸.

```python
bezout(240, 46)                 # (2, -9, 47), ou tout autre triplet juste
inverse_modulaire(7, 26)        # 15
inverse_modulaire(4, 10)        # None
inverse_modulaire(-3, 7)        # 2 : -3 ≡ 4 et 4 × 2 = 8 ≡ 1
puissance_modulaire(3, 10**18, 7)   # 4
puissance_modulaire(5, 0, 1)        # 0 : tout est nul modulo 1
```
