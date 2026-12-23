import math
from itertools import pairwise


def vitesses(trames):
    """(t, vitesse en m/s) pour chaque paire de trames consécutives valide."""
    for (t1, x1, y1), (t2, x2, y2) in pairwise(trames):
        duree = t2 - t1
        if duree <= 0:
            continue
        yield t2, round(math.dist((x1, y1), (x2, y2)) / duree, 2)


def exces(trames, limite):
    """Les (t, vitesse) au-dessus de la limite."""
    return ((t, v) for t, v in vitesses(trames) if v > limite)


def distance_totale(trames):
    """Somme des distances entre trames consécutives, arrondie au dixième."""
    return round(sum(math.dist(a[1:], b[1:]) for a, b in pairwise(trames)), 1)
