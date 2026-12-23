import heapq

MODULO = 1_000_000_007


def itineraires(n, rues, depart, arrivee):
    """Dijkstra, en comptant pour chaque carrefour les itinéraires qui atteignent sa distance minimale."""
    voisins = [[] for _ in range(n)]
    for a, b, minutes in rues:
        voisins[a].append((b, minutes))
        voisins[b].append((a, minutes))

    distance = [None] * n
    nombre = [0] * n
    distance[depart] = 0
    nombre[depart] = 1
    tas = [(0, depart)]
    while tas:
        d, c = heapq.heappop(tas)
        if d != distance[c]:
            continue  # une entrée périmée : le carrefour a été atteint plus tôt
        for v, minutes in voisins[c]:
            nd = d + minutes
            if distance[v] is None or nd < distance[v]:
                distance[v] = nd
                nombre[v] = nombre[c]
                heapq.heappush(tas, (nd, v))
            elif nd == distance[v]:
                nombre[v] = (nombre[v] + nombre[c]) % MODULO
    if distance[arrivee] is None:
        return None
    return (distance[arrivee], nombre[arrivee])
