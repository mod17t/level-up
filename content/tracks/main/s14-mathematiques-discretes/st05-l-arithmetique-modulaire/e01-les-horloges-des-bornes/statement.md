## Exemple commenté : Euclide étendu, sans récursion

```python
def bezout(a, b):
    """(g, u, v) avec g = pgcd(a, b) et a·u + b·v = g."""
    r0, u0, v0 = a, 1, 0          # r0 = a·u0 + b·v0
    r1, u1, v1 = b, 0, 1          # r1 = a·u1 + b·v1
    while r1 != 0:
        q = r0 // r1
        r0, r1 = r1, r0 - q * r1
        u0, u1 = u1, u0 - q * u1
        v0, v1 = v1, v0 - q * v1
    return r0, u0, v0


print(bezout(240, 46))     # (2, -9, 47) : 240 × (−9) + 46 × 47 = 2
```

| r | u | v | q |
|---|---|---|---|
| 240 | 1 | 0 | |
| 46 | 0 | 1 | 5 |
| 10 | 1 | −5 | 4 |
| 6 | −4 | 21 | 1 |
| 4 | 5 | −26 | 1 |
| 2 | −9 | 47 | 2 |
| 0 | | | |

- **Invariant** : chaque ligne vérifie `r = 240 u + 46 v`. Les deux premières le vérifient, et la ligne suivante,
  obtenue en retirant q fois l'une de l'autre, aussi. Le dernier reste non nul est le PGCD, avec ses coefficients.
- **L'inverse** : si `g = 1`, alors `a u ≡ 1 (mod b)`, donc `u mod b` est l'inverse de a modulo b. Ici,
  pgcd(240, 46) = 2 : 240 n'a pas d'inverse modulo 46.
- **Les horloges** : une borne revient à l'heure tous les m₁ minutes avec un décalage r₁, une autre tous les m₂
  avec r₂. Elles se retrouvent à l'instant x seulement si `x ≡ r₁ (mod m₁)` et `x ≡ r₂ (mod m₂)` : il faut
  `r₁ ≡ r₂ (mod pgcd(m₁, m₂))`.
