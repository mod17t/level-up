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
    if not rues_connexes(n, rues):
        return None
    impairs = sum(1 for d in degres(n, rues) if d % 2)
    if impairs == 0:
        return "cycle"
    if impairs == 2:
        return "chemin"
    return None


def circuit(n, rues):
    sorte = eulerien(n, rues)
    if sorte is None:
        return None
    adjacence = [[] for _ in range(n)]
    for i, (u, v) in enumerate(rues):
        adjacence[u].append((v, i))
        adjacence[v].append((u, i))
    depart = rues[0][0]
    if sorte == "chemin":
        depart = next(u for u, d in enumerate(degres(n, rues)) if d % 2)
    utilisee = [False] * len(rues)
    prochaine = [0] * n                  # prochaine rue à essayer depuis chaque carrefour
    pile = [depart]
    tour = []
    while pile:
        u = pile[-1]
        while prochaine[u] < len(adjacence[u]) and utilisee[adjacence[u][prochaine[u]][1]]:
            prochaine[u] += 1
        if prochaine[u] == len(adjacence[u]):
            tour.append(pile.pop())      # bloqué : u est définitivement placé
        else:
            v, i = adjacence[u][prochaine[u]]
            utilisee[i] = True
            pile.append(v)
    return tour[::-1]
