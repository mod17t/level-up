"""Décomposer une durée de recharge en blocs."""
from math import gcd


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
    # 5b doit avoir le même reste que n modulo 3 : b = 0, 2 ou 1 selon que ce reste vaut 0, 1 ou 2.
    blocs_de_5 = (0, 2, 1)[n % 3]
    reste = n - 5 * blocs_de_5
    if reste < 0:
        return None
    return (reste // 3, blocs_de_5)


def montants_impossibles(a, b):
    """Les durées > 0 impossibles avec des blocs de a et b minutes, triées. ValueError si elles sont en nombre infini."""
    if gcd(a, b) != 1:
        raise ValueError("seuls les multiples du PGCD sont possibles : une infinité d'impossibles")
    petit = min(a, b)
    possible = [True]                     # possible[0] : la durée nulle
    impossibles = []
    suite = 0                             # durées possibles consécutives
    n = 0
    while suite < petit:
        n += 1
        ok = (n >= a and possible[n - a]) or (n >= b and possible[n - b])
        possible.append(ok)
        if ok:
            suite += 1
        else:
            suite = 0
            impossibles.append(n)
    return impossibles
