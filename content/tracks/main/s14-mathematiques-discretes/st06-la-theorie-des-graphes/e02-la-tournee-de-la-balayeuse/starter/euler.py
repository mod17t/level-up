"""Passer une fois dans chaque rue."""


def degres(n, rues):
    d = [0] * n
    for u, v in rues:
        d[u] += 1
        d[v] += 1
    return d


def rues_connexes(n, rues):
    """True si toutes les rues sont dans une même composante connexe."""
    voisins = [[] for _ in range(n)]
    for u, v in rues:
        voisins[u].append(v)
        voisins[v].append(u)
    depart = rues[0][0]
    vus = {depart}
    pile = [depart]
    while pile:
        u = pile.pop()
        for v in voisins[u]:
            if v not in vus:
                vus.add(v)
                pile.append(v)
    return all(u in vus for u, _ in rues)


def eulerien(n, rues):
    raise NotImplementedError


def circuit(n, rues):
    raise NotImplementedError
