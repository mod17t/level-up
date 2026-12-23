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


def plus_proche(graphe, depart, cibles):
    dist = dijkstra(graphe, depart)
    accessibles = [(dist[c], c) for c in cibles if c in dist]
    if not accessibles:
        return None
    metres, cible = min(accessibles)
    return cible, metres


def dans_un_rayon(graphe, depart, metres):
    return sorted(c for c, d in dijkstra(graphe, depart).items() if d <= metres)
