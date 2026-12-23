"""Probabilités exactes sur un univers fini équiprobable."""
from fractions import Fraction


def probabilite(univers, A):
    """P(A) = |A| / |Ω|."""
    return Fraction(sum(1 for issue in univers if A(issue)), len(univers))


def conditionnelle(univers, A, B):
    raise NotImplementedError


def independants(univers, A, B):
    raise NotImplementedError


def esperance(univers, X):
    raise NotImplementedError


def loi(univers, X):
    raise NotImplementedError
