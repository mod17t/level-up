"""Compter les redistributions de colis."""


def binomial(n, k):
    """C(n, k) par le produit, en divisant au fur et à mesure."""
    if k < 0 or k > n:
        return 0
    r = 1
    for i in range(k):
        r = r * (n - i) // (i + 1)
    return r


def combinaisons_avec_repetition(n, k):
    raise NotImplementedError


def derangements(n):
    raise NotImplementedError


def surjections(k, n):
    raise NotImplementedError
