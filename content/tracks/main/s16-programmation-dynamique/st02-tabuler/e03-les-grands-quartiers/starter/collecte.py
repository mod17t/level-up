"""Collecte des colis dans les grands quartiers."""
from functools import cache


def colis_max(plan):
    """Le plus grand nombre de colis ramassés sur un trajet, ou None s'il n'y a aucun trajet."""
    hauteur, largeur = len(plan), len(plan[0])

    @cache
    def depuis(i, j):
        if i >= hauteur or j >= largeur or plan[i][j] == "#":
            return None
        ici = 1 if plan[i][j] == "c" else 0
        if (i, j) == (hauteur - 1, largeur - 1):
            return ici
        suites = [r for r in (depuis(i, j + 1), depuis(i + 1, j), depuis(i + 1, j + 1)) if r is not None]
        if not suites:
            return None
        return ici + max(suites)

    return depuis(0, 0)


def trajet_le_plus_riche(plan):
    """Les mouvements (d, b, x) d'un trajet qui ramasse colis_max colis, ou None."""
    return None
