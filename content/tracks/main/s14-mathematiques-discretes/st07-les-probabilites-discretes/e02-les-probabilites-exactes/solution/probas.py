"""Probabilités exactes sur un univers fini équiprobable."""
from collections import Counter
from fractions import Fraction


def probabilite(univers, A):
    """P(A) = |A| / |Ω|."""
    return Fraction(sum(1 for issue in univers if A(issue)), len(univers))


def conditionnelle(univers, A, B):
    restantes = [issue for issue in univers if B(issue)]
    if not restantes:
        return None
    return probabilite(restantes, A)


def independants(univers, A, B):
    les_deux = probabilite(univers, lambda issue: A(issue) and B(issue))
    return les_deux == probabilite(univers, A) * probabilite(univers, B)


def esperance(univers, X):
    return Fraction(sum(Fraction(X(issue)) for issue in univers), len(univers))


def loi(univers, X):
    effectifs = Counter(X(issue) for issue in univers)
    return {valeur: Fraction(k, len(univers)) for valeur, k in effectifs.items()}
