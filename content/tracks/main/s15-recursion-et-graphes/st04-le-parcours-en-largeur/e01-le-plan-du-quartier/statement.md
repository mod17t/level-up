## Exemple commenté : un plan quadrillé

```python
from collections import deque

PLAN = [
    "..#.",
    ".##.",
    "....",
]


def etapes(plan, depart, arrivee):
    dist = {depart: 0}
    file = deque([depart])
    while file:
        l, c = file.popleft()
        if (l, c) == arrivee:
            return dist[(l, c)]
        for dl, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nl, nc = l + dl, c + dc
            if 0 <= nl < len(plan) and 0 <= nc < len(plan[0]) and plan[nl][nc] != "#" and (nl, nc) not in dist:
                dist[(nl, nc)] = dist[(l, c)] + 1
                file.append((nl, nc))
    return None
```

1. Une case est un tuple `(ligne, colonne)` : hachable, il sert de clé dans `dist`.
2. Les voisins sont calculés à la volée : les quatre directions, dans le plan, hors obstacle, pas encore vus.
3. `dist` mémorise les distances **et** les cases déjà vues ; une case y entre au moment où elle entre dans la
   file.
4. On s'arrête dès que l'arrivée **sort** de la file : sa distance est alors définitive.
5. `None` si la file se vide sans atteindre l'arrivée : elle est inaccessible.
