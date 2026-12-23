## Exemple commenté : deux camps, ou une preuve que c'est impossible

```python
from collections import deque


def deux_camps(n, aretes):
    """Les camps (0 ou 1) de chaque sommet, ou une arête qui relie deux sommets du même camp."""
    voisins = [[] for _ in range(n)]
    for u, v in aretes:
        voisins[u].append(v)
        voisins[v].append(u)
    camp = [None] * n
    for racine in range(n):
        if camp[racine] is not None:
            continue
        camp[racine] = 0
        file = deque([racine])
        while file:
            u = file.popleft()
            for v in voisins[u]:
                if camp[v] is None:
                    camp[v] = 1 - camp[u]
                    file.append(v)
                elif camp[v] == camp[u]:
                    return ("conflit", (u, v))
    return ("camps", camp)


print(deux_camps(4, [(0, 1), (1, 2), (2, 3), (3, 0)]))   # ('camps', [0, 1, 0, 1])
print(deux_camps(3, [(0, 1), (1, 2), (2, 0)]))           # ('conflit', (1, 2))
```

- Le camp d'un sommet est la **parité de sa distance** à la racine de sa composante : le parcours en largeur la
  calcule.
- Une arête entre deux sommets du même camp relie deux sommets de distances de même parité. Avec les chemins de
  l'arbre du parcours jusqu'à leur ancêtre commun, elle ferme un **cycle impair** : aucun découpage en deux camps
  n'existe.
- Ici, l'exemple ne renvoie que l'arête fautive. Le ticket demande le cycle complet : une preuve qu'on vérifie
  sans faire confiance au code.
- **Degrés** : dans le carré, chaque sommet a 2 arêtes, total 8 = 2 × 4 arêtes (lemme des poignées de main), et
  tous les degrés sont pairs : la balayeuse peut en faire le tour et revenir.
