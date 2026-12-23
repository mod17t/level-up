"""Propriétés des relations du registre."""
from collections import defaultdict


def reflexive(E, R):
    """Chaque élément de E est en relation avec lui-même."""
    return all((x, x) in R for x in E)


def symetrique(R):
    """Chaque couple a son couple retourné."""
    return all((y, x) in R for (x, y) in R)


def antisymetrique(R):
    return all(x == y or (y, x) not in R for (x, y) in R)


def _successeurs(R):
    succ = defaultdict(set)
    for x, y in R:
        succ[x].add(y)
    return succ


def transitive(R):
    succ = _successeurs(R)
    return all((x, z) in R for (x, y) in R for z in succ[y])


def classes(E, R):
    """Les classes d'équivalence, triées, ou ValueError si R n'est pas une équivalence sur E."""
    if not (reflexive(E, R) and symetrique(R) and transitive(R)):
        raise ValueError("R n'est pas une relation d'équivalence sur E")
    succ = _successeurs(R)
    vus = set()
    resultat = []
    for x in sorted(E):
        if x not in vus:
            classe = sorted(succ[x])        # dans une équivalence, la classe de x est l'ensemble de ses partenaires
            vus.update(classe)
            resultat.append(classe)
    return resultat


def fermeture_transitive(E, R):
    succ = _successeurs(R)
    fermeture = set()
    for depart in E:
        pile = list(succ[depart])
        atteints = set(pile)
        while pile:
            y = pile.pop()
            for z in succ[y]:
                if z not in atteints:
                    atteints.add(z)
                    pile.append(z)
        fermeture.update((depart, z) for z in atteints)
    return fermeture
