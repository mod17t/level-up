---
title: Le parcours en largeur
level: 3
kind: procedural
minutes: 7
summary: Explorer un graphe couche par couche avec une file ; donne le plus court chemin en nombre d'étapes quand toutes les arêtes se valent.
seeAlso: [algo.file, algo.dfs, algo.dijkstra]
---
## Un graphe en Python

Un graphe se range dans un dict de listes d'adjacence : `{"A": ["B", "C"], "B": ["A"], ...}`. Une grille
(`["..#", ".#.", "..."]`) est un graphe implicite : les voisins d'une case sont ses quatre cases adjacentes
libres.

## L'algorithme

```python
from collections import deque


def distances(graphe, depart):
    dist = {depart: 0}
    file = deque([depart])
    while file:
        sommet = file.popleft()
        for voisin in graphe[sommet]:
            if voisin not in dist:          # marquer à l'ajout, pas au retrait
                dist[voisin] = dist[sommet] + 1
                file.append(voisin)
    return dist
```

La file sort les sommets dans l'ordre où ils ont été découverts : d'abord tous ceux à distance 1, puis tous
ceux à distance 2… La première fois qu'on atteint un sommet, c'est donc par un plus court chemin.

## Retrouver le chemin

Retenir pour chaque sommet **d'où on vient** (`parent[voisin] = sommet`), puis remonter de l'arrivée au départ
et inverser.

## Variantes utiles

- **Plusieurs départs** : mettre tous les départs dans la file avec la distance 0. On obtient la distance à la
  borne de recharge la plus proche pour toutes les cases en un seul parcours.
- **Coût** : O(S + A), chaque sommet et chaque arête une fois.

## Les pièges

- `list.pop(0)` au lieu de `deque.popleft()` : O(n) par retrait.
- Marquer un sommet visité au retrait plutôt qu'à l'ajout : il entre plusieurs fois dans la file.
- Utiliser le BFS quand les arêtes ont des longueurs différentes : il faut Dijkstra.
