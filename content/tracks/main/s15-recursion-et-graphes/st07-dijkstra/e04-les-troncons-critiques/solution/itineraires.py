"""Itinéraires et tronçons critiques du réseau de Volta."""

import heapq


def _graphe(troncons, fermes):
    fermes = {frozenset(paire) for paire in fermes}
    graphe = {}
    for a, b, metres in troncons:
        if metres <= 0:
            raise ValueError(f"tronçon {a}-{b} : longueur impossible ({metres} m)")
        graphe.setdefault(a, {})
        graphe.setdefault(b, {})
        if frozenset((a, b)) in fermes:
            continue
        # Plusieurs tronçons entre deux carrefours : seul le plus court compte.
        graphe[a][b] = min(metres, graphe[a].get(b, metres))
        graphe[b][a] = graphe[a][b]
    return graphe


def itineraire(troncons, depart, arrivee, fermes=()):
    graphe = _graphe(troncons, fermes)
    if depart not in graphe:
        return None
    # Clé : (mètres, nombre de tronçons, chemin) ; l'ordre est conservé quand on prolonge deux chemins par le
    # même tronçon, donc la première sortie d'un carrefour est la meilleure selon les trois critères.
    meilleur = {depart: (0, 0, [depart])}
    tas = [(0, 0, [depart])]
    while tas:
        cle = heapq.heappop(tas)
        metres, nombre, chemin = cle
        sommet = chemin[-1]
        if cle > meilleur[sommet]:
            continue
        if sommet == arrivee:
            return metres, chemin
        for voisin, longueur in graphe[sommet].items():
            candidat = (metres + longueur, nombre + 1, chemin + [voisin])
            if voisin not in meilleur or candidat < meilleur[voisin]:
                meilleur[voisin] = candidat
                heapq.heappush(tas, candidat)
    return None


def _distance(graphe, depart, arrivee, ferme):
    """Dijkstra sur les seules distances, le tronçon `ferme` (une paire) retiré : les égalités n'importent pas ici."""
    distances = {depart: 0}
    tas = [(0, depart)]
    while tas:
        d, sommet = heapq.heappop(tas)
        if d > distances[sommet]:
            continue                      # entrée périmée
        if sommet == arrivee:
            return d
        for voisin, longueur in graphe[sommet].items():
            if (sommet, voisin) == ferme or (voisin, sommet) == ferme:
                continue
            nd = d + longueur
            if nd < distances.get(voisin, nd + 1):
                distances[voisin] = nd
                heapq.heappush(tas, (nd, voisin))
    return None


def troncons_critiques(troncons, depart, arrivee):
    reference = itineraire(troncons, depart, arrivee)
    if reference is None:
        return []
    metres, chemin = reference
    graphe = _graphe(troncons, ())
    critiques = []
    for a, b in zip(chemin, chemin[1:]):  # seuls les tronçons du meilleur itinéraire peuvent compter
        autre = _distance(graphe, depart, arrivee, (a, b))
        if autre is None or autre > metres:
            critiques.append(tuple(sorted((a, b))))
    return sorted(critiques)
