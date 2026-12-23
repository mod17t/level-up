"""Arithmétique modulaire, sans pow."""


def pgcd(a, b):
    while b:
        a, b = b, a % b
    return abs(a)


def bezout(a, b):
    """(g, u, v) avec g = pgcd(a, b) et a·u + b·v == g."""
    raise NotImplementedError


def inverse_modulaire(a, m):
    """x dans [0, m) avec a·x ≡ 1 (mod m), ou None."""
    raise NotImplementedError


def puissance_modulaire(a, e, m):
    """a^e mod m, en O(log e) multiplications."""
    raise NotImplementedError
