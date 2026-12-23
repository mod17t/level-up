"""Plan de recharge d'un robot sur une route longue distance."""


def plan_de_recharge(stations, destination, autonomie):
    """(coût total, kilomètres des arrêts) le moins cher, avec le moins d'arrêts à coût égal ; ou None."""
    positions = [0] + [km for km, _ in stations]
    prix = [0] + [p for _, p in stations]
    n = len(positions)
    meilleur = [None] * n            # (coût, arrêts) pour arriver à la borne i et y recharger
    precedent = [None] * n
    meilleur[0] = (0, 0)
    for i in range(1, n):
        j = i - 1
        while j >= 0 and positions[i] - positions[j] <= autonomie:
            if meilleur[j] is not None:
                candidat = (meilleur[j][0] + prix[i], meilleur[j][1] + 1)
                if meilleur[i] is None or candidat < meilleur[i]:
                    meilleur[i], precedent[i] = candidat, j
            j -= 1

    fin, j = None, n - 1
    while j >= 0 and destination - positions[j] <= autonomie:
        if meilleur[j] is not None and (fin is None or meilleur[j] < meilleur[fin]):
            fin = j
        j -= 1
    if fin is None:
        return None
    arrets, i = [], fin
    while i != 0:
        arrets.append(positions[i])
        i = precedent[i]
    return meilleur[fin][0], arrets[::-1]
