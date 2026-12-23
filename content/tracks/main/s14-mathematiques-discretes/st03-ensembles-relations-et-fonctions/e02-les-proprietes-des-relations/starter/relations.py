"""Propriétés des relations du registre."""


def reflexive(E, R):
    """Chaque élément de E est en relation avec lui-même."""
    return all((x, x) in R for x in E)


def symetrique(R):
    """Chaque couple a son couple retourné."""
    return all((y, x) in R for (x, y) in R)


def antisymetrique(R):
    raise NotImplementedError


def transitive(R):
    raise NotImplementedError


def classes(E, R):
    """Les classes d'équivalence, triées, ou ValueError si R n'est pas une équivalence sur E."""
    raise NotImplementedError


def fermeture_transitive(E, R):
    raise NotImplementedError
