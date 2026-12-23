import heapq


def capacite_minimale(n, rues, depart, arrivee):
    """Dijkstra où le coût d'un chemin est sa rue la plus exigeante, et non la somme de ses rues."""
    voisins = [[] for _ in range(n)]
    for a, b, energie in rues:
        voisins[a].append((b, energie))
        voisins[b].append((a, energie))

    meilleur = [None] * n
    meilleur[depart] = 0
    tas = [(0, depart)]
    while tas:
        capacite, c = heapq.heappop(tas)
        if capacite > meilleur[c]:
            continue
        if c == arrivee:
            return capacite
        for v, energie in voisins[c]:
            besoin = max(capacite, energie)
            if meilleur[v] is None or besoin < meilleur[v]:
                meilleur[v] = besoin
                heapq.heappush(tas, (besoin, v))
    return None
