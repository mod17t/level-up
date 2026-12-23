import math
from itertools import pairwise


def vitesses(trames):
    """(t, vitesse en m/s) pour chaque paire de trames consécutives valide."""
    for (t1, x1, y1), (t2, x2, y2) in pairwise(trames):
        # À FAIRE : ignorer les paires invalides, calculer la vitesse
        vitesse = 0.0
        yield t2, vitesse


def exces(trames, limite):
    """Les (t, vitesse) au-dessus de la limite."""
    # À FAIRE
    return []


def distance_totale(trames):
    """Somme des distances entre trames consécutives, arrondie au dixième."""
    # À FAIRE
    return 0.0
