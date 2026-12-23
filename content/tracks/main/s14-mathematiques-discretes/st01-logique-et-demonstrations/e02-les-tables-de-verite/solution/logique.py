"""Vérifier des formules logiques par leur table de vérité."""
from itertools import product


def implique(a, b):
    """a ⇒ b : fausse seulement si a est vraie et b fausse."""
    return (not a) or b


def lignes(n):
    """Les 2ⁿ combinaisons de n booléens, de (False, …, False) à (True, …, True)."""
    return list(product((False, True), repeat=n))


def contre_exemple(formule, n):
    """La première ligne où la formule est fausse, ou None."""
    for valeurs in product((False, True), repeat=n):
        if not formule(*valeurs):
            return valeurs
    return None


def tautologie(formule, n):
    """True si la formule est vraie sur toutes les lignes."""
    return contre_exemple(formule, n) is None


def equivalentes(f, g, n):
    """True si f et g ont la même valeur sur toutes les lignes."""
    return tautologie(lambda *v: bool(f(*v)) == bool(g(*v)), n)
