"""Compter les redistributions de colis."""
from math import factorial


def binomial(n, k):
    """C(n, k) par le produit, en divisant au fur et à mesure."""
    if k < 0 or k > n:
        return 0
    r = 1
    for i in range(k):
        r = r * (n - i) // (i + 1)
    return r


def combinaisons_avec_repetition(n, k):
    if n == 0:
        return 1 if k == 0 else 0
    return binomial(n + k - 1, k)          # k étoiles, n - 1 barres


def derangements(n):
    # Défaut i : le colis i est dans son casier. Forcer i défauts choisis laisse (n - i)! mélanges.
    return sum((-1) ** i * binomial(n, i) * factorial(n - i) for i in range(n + 1))


def surjections(k, n):
    # Défaut j : le casier j reste vide. Forcer i casiers vides laisse (n - i)^k fonctions.
    return sum((-1) ** i * binomial(n, i) * (n - i) ** k for i in range(n + 1))
