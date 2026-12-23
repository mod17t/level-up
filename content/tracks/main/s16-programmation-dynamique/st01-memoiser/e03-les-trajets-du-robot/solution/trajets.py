"""Trajets d'un robot dans le plan d'un quartier."""
from functools import cache


def trajets(plan):
    """Nombre de trajets du coin haut gauche au coin bas droit (droite, bas, diagonale)."""
    hauteur, largeur = len(plan), len(plan[0])

    @cache
    def depuis(i, j):
        if i >= hauteur or j >= largeur or plan[i][j] == "#":
            return 0
        if (i, j) == (hauteur - 1, largeur - 1):
            return 1
        return depuis(i + 1, j) + depuis(i, j + 1) + depuis(i + 1, j + 1)

    return depuis(0, 0)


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
        suites = [r for r in (depuis(i + 1, j), depuis(i, j + 1), depuis(i + 1, j + 1)) if r is not None]
        if not suites:
            return None
        return ici + max(suites)

    return depuis(0, 0)
