## Exemple commenté : l'itinéraire au mètre près

```python
import heapq

RESEAU = {
    "depot": [("gare", 900), ("parc", 100)],
    "parc": [("depot", 100), ("ecole", 100)],
    "ecole": [("parc", 100), ("gare", 100)],
    "gare": [("depot", 900), ("ecole", 100)],
}


def itineraire(graphe, depart, arrivee):
    dist, parent = {depart: 0}, {depart: None}
    tas = [(0, depart)]
    while tas:
        d, sommet = heapq.heappop(tas)
        if d > dist[sommet]:
            continue
        if sommet == arrivee:
            chemin = []
            while sommet is not None:
                chemin.append(sommet)
                sommet = parent[sommet]
            return d, chemin[::-1]
        for voisin, longueur in graphe[sommet]:
            nd = d + longueur
            if nd < dist.get(voisin, float("inf")):
                dist[voisin], parent[voisin] = nd, sommet
                heapq.heappush(tas, (nd, voisin))
    return None
```

1. Le tas contient des paires `(distance, carrefour)` : `heappop` sort le carrefour le plus proche connu.
2. Une entrée dont la distance dépasse la meilleure connue est **périmée** : on la saute.
3. Quand l'arrivée **sort** du tas, sa distance est définitive : on reconstruit le chemin avec `parent`.
4. À chaque amélioration, on met à jour la distance **et** le parent, puis on pousse une nouvelle entrée.
5. `None` si le tas se vide : l'arrivée est inaccessible.
