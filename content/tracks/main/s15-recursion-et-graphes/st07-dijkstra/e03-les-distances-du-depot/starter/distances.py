"""Distances en mètres sur le réseau de Volta."""

import heapq


def dijkstra(graphe, depart):
    """Distance en mètres du départ à chaque carrefour accessible."""
    dist = {depart: 0}
    tas = [(0, depart)]
    while tas:
        d, sommet = heapq.heappop(tas)
        if d > dist[sommet]:
            continue
        for voisin, longueur in graphe[sommet]:
            nd = d + longueur
            if nd < dist.get(voisin, float("inf")):
                dist[voisin] = nd
                heapq.heappush(tas, (nd, voisin))
    return dist


def itineraire(graphe, depart, arrivee):
    return None


def plus_proche(graphe, depart, cibles):
    return None


def dans_un_rayon(graphe, depart, metres):
    return []
