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
    return None


def a_distance(graphe, depart, k):
    return []


def injoignables(graphe, depart):
    return []
