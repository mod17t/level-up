---
title: L'arbre couvrant minimal
level: 3
kind: procedural
minutes: 8
summary: Relier tous les sommets d'un graphe pondéré au moindre coût total ; Kruskal trie les arêtes et les ajoute avec un union-find, Prim fait grandir un arbre avec un tas.
seeAlso: [algo.union-find, algo.tas, algo.glouton]
---
## Le problème

Des bornes et des liaisons possibles, chacune avec un coût. On veut que toutes les bornes soient reliées
(directement ou non) pour un coût total minimal. La solution n'a jamais de cycle (on pourrait retirer une
arête du cycle) : c'est un **arbre couvrant**, avec exactement `n - 1` arêtes si le graphe est connexe.

## Kruskal

```python
def kruskal(n, aretes):
    parent = list(range(n))

    def racine(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    cout, choisies = 0, []
    for poids, u, v in sorted(aretes):
        ru, rv = racine(u), racine(v)
        if ru != rv:
            parent[ru] = rv
            cout += poids
            choisies.append((poids, u, v))
    return cout, choisies
```

Un glouton : la moins chère d'abord, sauf si elle ferme un cycle (ses deux bouts sont déjà reliés). Coût :
O(E log E) pour le tri, presque rien pour l'union-find. Si l'on a choisi moins de `n - 1` arêtes, le graphe
n'est pas connexe.

## Pourquoi c'est juste

**La propriété de coupe** : coupe les sommets en deux groupes ; la moins chère des arêtes qui traversent la
coupe appartient à un arbre couvrant minimal. Kruskal ne prend une arête que si c'est la moins chère qui
relie deux groupes encore séparés : il applique cette propriété à chaque fois. C'est un argument d'échange,
comme pour les missions de la saison 16.

## Prim

On part d'un sommet et on ajoute toujours l'arête la moins chère qui sort de l'arbre, avec un tas d'arêtes
candidates (les entrées périmées sont ignorées, comme dans Dijkstra). O(E log E) aussi. Sur un graphe dense, sa
version sans tas, en O(V²), fait mieux.

## S'arrêter avant la fin

Arrêter Kruskal quand il reste `k` groupes donne un **regroupement** en `k` groupes qui maximise la plus
petite distance entre deux groupes : cette distance est le poids de la prochaine arête que Kruskal aurait
acceptée.
