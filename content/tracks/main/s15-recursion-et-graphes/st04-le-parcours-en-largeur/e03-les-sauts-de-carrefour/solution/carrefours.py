"""Distances en nombre d'étapes sur le réseau de carrefours."""

from collections import deque


def distances(graphe, depart):
    """Nombre d'étapes du départ à chaque carrefour atteignable."""
    dist = {depart: 0}
    file = deque([depart])
    while file:
        sommet = file.popleft()
        for voisin in graphe[sommet]:
            if voisin not in dist:
                dist[voisin] = dist[sommet] + 1
                file.append(voisin)
    return dist


def chemin(graphe, depart, arrivee):
    parent = {depart: None}
    file = deque([depart])
    while file:
        sommet = file.popleft()
        if sommet == arrivee:
            trajet = []
            while sommet is not None:
                trajet.append(sommet)
                sommet = parent[sommet]
            return trajet[::-1]
        for voisin in graphe[sommet]:
            if voisin not in parent:
                parent[voisin] = sommet
                file.append(voisin)
    return None


def a_distance(graphe, depart, k):
    return sorted(c for c, d in distances(graphe, depart).items() if d == k)


def injoignables(graphe, depart):
    atteints = distances(graphe, depart)
    return sorted(c for c in graphe if c not in atteints)
