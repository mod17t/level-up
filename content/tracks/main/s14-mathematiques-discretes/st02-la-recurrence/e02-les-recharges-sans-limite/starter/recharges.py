"""Décomposer une durée de recharge en blocs."""


def recharge(n):
    """(a, b) avec 3a + 5b = n, pour n >= 8 : la preuve par récurrence forte, mot pour mot."""
    if n == 8:
        return (1, 1)
    if n == 9:
        return (3, 0)
    if n == 10:
        return (0, 2)
    a, b = recharge(n - 3)
    return (a + 1, b)


def decomposer(n):
    """(a, b) avec 3a + 5b == n, ou None si c'est impossible. Sans récursion, en temps constant."""
    raise NotImplementedError


def montants_impossibles(a, b):
    """Les durées > 0 impossibles avec des blocs de a et b minutes, triées. ValueError si elles sont en nombre infini."""
    raise NotImplementedError
