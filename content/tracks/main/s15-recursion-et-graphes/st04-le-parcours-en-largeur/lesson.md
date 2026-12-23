## Le réseau est un graphe

Les carrefours sont des **sommets**, les trottoirs qui les relient des **arêtes**. En Python, un dict de listes
d'adjacence suffit :

```python
reseau = {
    "depot": ["gare", "parc"],
    "gare": ["depot", "port"],
    "parc": ["depot", "port"],
    "port": ["gare", "parc", "quai"],
    "quai": ["port"],
}
```

Une grille (`plan = ["..#", ".#.", "..."]`) est un graphe **implicite** : les voisins d'une case `(l, c)` sont
les quatre cases `(l ± 1, c)` et `(l, c ± 1)` qui sont dans le plan et libres. On les calcule au besoin.

## Couche par couche

```python
from collections import deque


def distances(graphe, depart):
    dist = {depart: 0}
    file = deque([depart])
    while file:
        sommet = file.popleft()
        for voisin in graphe[sommet]:
            if voisin not in dist:
                dist[voisin] = dist[sommet] + 1
                file.append(voisin)
    return dist
```

La file sort d'abord le départ, puis tous les sommets à une étape, puis tous ceux à deux étapes… Un sommet est
donc découvert la première fois **depuis la couche la plus proche** : sa distance est la plus courte possible.

- `deque.popleft()` est en O(1) ; `list.pop(0)` décale toute la liste.
- `dist` sert aussi d'ensemble des sommets vus. On marque **à l'entrée** dans la file : un sommet n'y entre
  qu'une fois.
- Coût : O(S + A), chaque sommet et chaque arête une fois.

## Le chemin

Il suffit de retenir d'où l'on vient :

```python
parent = {depart: None}
# … dans la boucle, à la découverte : parent[voisin] = sommet
chemin, s = [], arrivee
while s is not None:
    chemin.append(s)
    s = parent[s]
chemin.reverse()
```

## Plusieurs départs

Pour la distance de chaque case à la borne **la plus proche**, inutile de lancer un parcours par borne : on met
toutes les bornes dans la file au départ, à distance 0. Le parcours s'étend depuis toutes à la fois, et chaque
case est atteinte d'abord par la borne la plus proche.

## Ce que le parcours en largeur ne sait pas faire

Il compte des **étapes**. Si les trottoirs ont des longueurs différentes, le chemin le plus court en étapes
n'est pas forcément le plus court en mètres : c'est le rôle de Dijkstra (étape 7).
