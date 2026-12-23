## Des étapes aux mètres

Le parcours en largeur compte des **étapes**. Sur un réseau où chaque trottoir a sa longueur, le chemin avec le
moins d'étapes peut être bien plus long en mètres. Le graphe devient **pondéré** :

```python
reseau = {
    "depot": [("gare", 900), ("parc", 100)],
    "parc": [("depot", 100), ("ecole", 100)],
    "ecole": [("parc", 100), ("gare", 100)],
    "gare": [("depot", 900), ("ecole", 100)],
}
```

Du dépôt à la gare : 1 étape mais 900 m en direct, 3 étapes mais 300 m par le parc et l'école.

## L'idée

Dijkstra généralise le parcours en largeur : au lieu de sortir les sommets dans l'ordre où ils ont été
découverts, il sort toujours le sommet **le plus proche connu**. Il faut donc une structure qui donne le
minimum rapidement : un **tas** (`heapq`, saison 8).

```python
import heapq


def dijkstra(graphe, depart):
    dist = {depart: 0}
    tas = [(0, depart)]
    while tas:
        d, sommet = heapq.heappop(tas)
        if d > dist[sommet]:
            continue                        # entrée périmée
        for voisin, longueur in graphe[sommet]:
            nd = d + longueur
            if nd < dist.get(voisin, float("inf")):
                dist[voisin] = nd
                heapq.heappush(tas, (nd, voisin))
    return dist
```

## Pourquoi c'est juste

Quand un sommet sort du tas avec sa distance à jour, aucun chemin plus court ne peut encore être trouvé : tout
autre chemin passerait par un sommet encore dans le tas, donc déjà au moins aussi loin, et ajouterait des
longueurs **positives ou nulles**. La distance du sommet est **définitive**.

D'où la limite : avec une longueur négative (une « réduction »), un sommet déjà sorti pourrait encore baisser.
Il faut alors d'autres algorithmes (Bellman-Ford), hors du programme de cette saison.

## Les entrées périmées

`heapq` ne sait pas modifier la priorité d'un élément. Quand on trouve un meilleur chemin vers un sommet, on
pousse **une nouvelle entrée** ; l'ancienne reste dans le tas. À la sortie, on la reconnaît (`d > dist[sommet]`)
et on la saute. Sans ce test, le résultat reste juste mais on refait le travail du sommet pour rien.

## L'itinéraire

Comme pour le parcours en largeur, on retient `parent[voisin] = sommet` à chaque **amélioration**, puis on
remonte depuis l'arrivée. On peut s'arrêter dès que l'arrivée sort du tas.

## Départager les égalités

Deux itinéraires de même longueur : lequel rendre ? Pour un résultat déterministe, on met les critères dans la
clé du tas : `(metres, nombre_de_troncons, chemin)`. Les tuples se comparent élément par élément, et l'ordre est
préservé quand on prolonge deux chemins par le même tronçon : Dijkstra reste juste avec cette clé composée.

## Coût

O((S + A) log S) : chaque arête peut pousser une entrée, chaque entrée coûte O(log S).
