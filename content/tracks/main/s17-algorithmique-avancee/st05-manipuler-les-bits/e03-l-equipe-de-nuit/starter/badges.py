"""Droits des badges des robots, codés sur des bits."""

DROITS = ["quai", "tapis", "froid", "nuit", "hauteur", "colis lourds", "douane", "atelier"]


def masque(noms):
    """Le masque qui contient ces droits (le droit DROITS[i] est le bit i)."""
    m = 0
    for nom in noms:
        m |= 1 << DROITS.index(nom)
    return m


def noms(m):
    """Les droits présents dans le masque, dans l'ordre de DROITS."""
    raise NotImplementedError


def plus_petite_equipe(badges, exiges):
    """Les numéros d'une plus petite équipe de robots qui, ensemble, ont tous les droits exigés."""
    raise NotImplementedError
