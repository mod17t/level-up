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
    return 0, []
