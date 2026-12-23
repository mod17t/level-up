"""Choix des missions de la nuit."""
from bisect import bisect_right


def missions_max(missions):
    """Les noms d'un plus grand ensemble de missions compatibles, par heure de début."""
    gardees, fin_courante = [], None
    for nom, debut, fin, _ in sorted(missions, key=lambda m: m[2]):
        if fin_courante is None or debut >= fin_courante:
            gardees.append(nom)
            fin_courante = fin
    return gardees


def missions_rentables(missions):
    """(valeur totale maximale, noms des missions gardées, par heure de début)."""
    triees = sorted(missions, key=lambda m: m[2])
    fins = [fin for _, _, fin, _ in triees]
    # meilleur[i] : la meilleure valeur avec les i premières missions de triees
    meilleur = [0] * (len(triees) + 1)
    avant = [0] * (len(triees) + 1)        # avant[i] : missions qui finissent avant le début de la i-ème
    for i in range(1, len(triees) + 1):
        _, debut, _, valeur = triees[i - 1]
        avant[i] = bisect_right(fins, debut, 0, i - 1)
        meilleur[i] = max(meilleur[i - 1], valeur + meilleur[avant[i]])

    noms, i = [], len(triees)
    while i > 0:
        if meilleur[i] == meilleur[i - 1]:
            i -= 1
        else:
            noms.append(triees[i - 1][0])
            i = avant[i]
    return meilleur[-1], noms[::-1]
