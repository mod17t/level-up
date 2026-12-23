"""Distances aux bornes de recharge dans les zones piétonnes."""

from collections import deque


def _libre(plan, case):
    l, c = case
    return 0 <= l < len(plan) and 0 <= c < len(plan[l]) and plan[l][c] != "#"


def _voisins(plan, case):
    l, c = case
    for voisin in ((l - 1, c), (l + 1, c), (l, c - 1), (l, c + 1)):
        if _libre(plan, voisin):
            yield voisin


def _parcours(plan, departs):
    """Distance de chaque case atteignable au départ le plus proche."""
    dist = {case: 0 for case in departs}
    file = deque(departs)
    while file:
        case = file.popleft()
        for voisin in _voisins(plan, case):
            if voisin not in dist:
                dist[voisin] = dist[case] + 1
                file.append(voisin)
    return dist


def distances_aux_bornes(plan):
    bornes = [(l, c) for l, ligne in enumerate(plan) for c, x in enumerate(ligne) if x == "B"]
    dist = _parcours(plan, bornes)
    return [[dist.get((l, c)) for c in range(len(ligne))] for l, ligne in enumerate(plan)]


def longueur_du_trajet(plan, depart, arrivee):
    if not (_libre(plan, depart) and _libre(plan, arrivee)):
        return None
    return _parcours(plan, [depart]).get(arrivee)


def case_la_plus_isolee(plan):
    meilleure, meilleure_distance = None, -1
    for l, ligne in enumerate(distances_aux_bornes(plan)):
        for c, d in enumerate(ligne):
            if d is not None and d > meilleure_distance:  # strict : à égalité, la première en lisant le plan
                meilleure, meilleure_distance = (l, c), d
    return meilleure
