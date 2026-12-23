## Exemple commenté : mémoïser les trajets

Un robot va du carrefour `(0, 0)` au carrefour `(l, c)` en allant à droite, en bas, ou en diagonale :

```python
from functools import cache


def trajets_naif(l, c):
    if l == 0 or c == 0:
        return 1
    return trajets_naif(l - 1, c) + trajets_naif(l, c - 1) + trajets_naif(l - 1, c - 1)


@cache
def trajets(l, c):
    if l == 0 or c == 0:
        return 1
    return trajets(l - 1, c) + trajets(l, c - 1) + trajets(l - 1, c - 1)


def trajets_ouverts(plan):
    hauteur, largeur = len(plan), len(plan[0])

    @cache
    def depuis(i, j):
        if i >= hauteur or j >= largeur or plan[i][j] == "#":
            return 0
        if (i, j) == (hauteur - 1, largeur - 1):
            return 1
        return depuis(i + 1, j) + depuis(i, j + 1) + depuis(i + 1, j + 1)

    return depuis(0, 0)
```

1. `trajets_naif` est juste : un trajet vers `(l, c)` arrive forcément d'au-dessus, de la gauche ou de la
   diagonale. Mais le même `(i, j)` est atteint par de nombreuses branches de l'arbre d'appels, et chacune le
   recalcule.
2. `trajets` est le même code avec `@cache`. Avant d'exécuter le corps, le décorateur cherche `(l, c)` dans un
   dict ; chaque état n'est calculé qu'une fois.
3. `trajets_ouverts` lit un plan où `#` marque un carrefour fermé. L'état reste la position : le plan ne change
   pas d'un appel à l'autre, il est lu par fermeture. La fonction mémoïsée est créée à chaque appel, avec un
   cache vide.
4. La profondeur de la récursion suit la longueur d'un trajet. Dans le correcteur, elle doit rester petite.
