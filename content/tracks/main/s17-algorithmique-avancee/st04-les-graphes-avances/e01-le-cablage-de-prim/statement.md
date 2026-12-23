## Exemple commenté : le câblage de Prim

Kruskal trie toutes les liaisons du centre de tri. Prim, lui, fait grandir un seul réseau depuis une borne :

```python
import heapq


def prim(voisins):
    """voisins : {borne: [(cout, autre_borne), ...]}, liaisons dans les deux sens.
    Renvoie le coût du câblage minimal, ou None si certaines bornes ne peuvent pas être reliées."""
    if not voisins:
        return 0
    depart = next(iter(voisins))
    relie = set()
    tas = [(0, depart)]
    total = 0
    while tas and len(relie) < len(voisins):
        cout, borne = heapq.heappop(tas)
        if borne in relie:
            continue
        relie.add(borne)
        total += cout
        for cout_suivant, autre in voisins[borne]:
            if autre not in relie:
                heapq.heappush(tas, (cout_suivant, autre))
    return total if len(relie) == len(voisins) else None
```

1. Le tas contient les liaisons candidates : celles qui partent d'une borne déjà reliée. On en sort toujours
   la moins chère.
2. Une borne peut être dans le tas plusieurs fois, par plusieurs liaisons. Seule la première sortie compte ;
   les suivantes sont **périmées**, comme dans Dijkstra.
3. La liaison sortie est la moins chère entre le réseau actuel et le reste : c'est la propriété de coupe,
   appliquée à la coupe « bornes reliées / autres bornes ».
4. Si le tas se vide avant que toutes les bornes soient reliées, le plan n'est pas connexe.
