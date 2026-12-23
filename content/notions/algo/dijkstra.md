---
title: L'algorithme de Dijkstra
level: 3
kind: procedural
minutes: 8
summary: Le plus court chemin dans un graphe aux arêtes de longueurs positives, en sortant toujours le sommet le plus proche d'un tas.
seeAlso: [algo.tas, algo.bfs]
---
## Quand le BFS ne suffit plus

Le BFS compte des étapes. Quand les trottoirs ont des longueurs différentes, un chemin de trois segments courts
peut battre un chemin d'un seul segment très long. Dijkstra généralise le BFS : au lieu d'une file, un **tas**
qui sort toujours le sommet de plus petite distance connue.

## L'algorithme

```python
import heapq


def dijkstra(graphe, depart):
    dist = {depart: 0}
    tas = [(0, depart)]
    while tas:
        d, sommet = heapq.heappop(tas)
        if d > dist[sommet]:
            continue                       # entrée périmée : on a trouvé mieux depuis
        for voisin, longueur in graphe[sommet]:
            nd = d + longueur
            if nd < dist.get(voisin, float("inf")):
                dist[voisin] = nd
                heapq.heappush(tas, (nd, voisin))
    return dist
```

Quand un sommet sort du tas avec sa distance à jour, cette distance est **définitive** : tout autre chemin
passerait par un sommet encore dans le tas, donc au moins aussi loin, et les longueurs ne sont jamais
négatives.

## Le chemin

Comme pour le BFS : `parent[voisin] = sommet` à chaque amélioration, puis remonter.

## Les pièges

- Une longueur **négative** casse la garantie : une distance « définitive » peut encore baisser.
- Oublier de sauter les entrées périmées : correct mais plus lent.
- `heapq` compare les tuples élément par élément : à distance égale, il compare les sommets (ils doivent être
  comparables, et cela fixe l'ordre de sortie).

## Coût

O((S + A) log S) avec un tas binaire.
