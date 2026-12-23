## Exemple commenté : tester une relation

Une relation sur `E` est un ensemble de couples. On teste chaque propriété en traduisant sa définition :

```python
def reflexive(E, R):
    return all((x, x) in R for x in E)


def symetrique(R):
    return all((y, x) in R for (x, y) in R)


def classes(E, R):
    """Les classes d'une relation d'équivalence."""
    assert reflexive(E, R) and symetrique(R)            # la transitivité se vérifie aussi, voir le ticket
    restants = set(E)
    resultat = []
    while restants:
        x = min(restants)
        classe = {y for y in restants if (x, y) in R}   # tout ce qui est équivalent à x
        resultat.append(sorted(classe))
        restants -= classe
    return resultat


E = {0, 1, 2, 3, 4, 5}
meme_reste = {(x, y) for x in E for y in E if x % 3 == y % 3}
print(classes(E, meme_reste))       # [[0, 3], [1, 4], [2, 5]]
```

- `R` est un `set` de tuples : tester `(x, y) in R` coûte O(1).
- `symetrique` n'a pas besoin de `E` : elle ne parle que des couples présents.
- `classes` n'a de sens que pour une équivalence : sans symétrie ni transitivité, « tout ce qui est équivalent à
  x » ne serait pas la même chose depuis un autre élément de la classe.
- Cette version coûte O(n²) tests ; on fera mieux avec un représentant canonique quand il existe.
