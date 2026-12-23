"""Répartir les robots en deux équipes, ou prouver que c'est impossible."""
from collections import deque


def deux_equipes(n, incompatibles):
    voisins = [[] for _ in range(n)]
    for u, v in incompatibles:
        voisins[u].append(v)
        voisins[v].append(u)
    camp = [-1] * n
    parent = [-1] * n
    for racine in range(n):
        if camp[racine] != -1:
            continue
        camp[racine] = 0
        file = deque([racine])
        while file:
            u = file.popleft()
            for v in voisins[u]:
                if camp[v] == -1:
                    camp[v] = 1 - camp[u]
                    parent[v] = u
                    file.append(v)
                elif camp[v] == camp[u]:
                    return ("cycle", _cycle_impair(parent, u, v))
    return ("equipes", camp)


def _cycle_impair(parent, u, v):
    """u et v sont voisins et à la même distance de la racine : on remonte des deux côtés jusqu'à se rejoindre."""
    gauche, droite = [u], [v]
    while u != v:
        u, v = parent[u], parent[v]
        gauche.append(u)
        droite.append(v)
    # gauche et droite finissent par le même ancêtre commun : on ne le garde qu'une fois
    return gauche + droite[-2::-1]
