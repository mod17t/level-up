"""Arithmétique modulaire, sans pow."""


def pgcd(a, b):
    while b:
        a, b = b, a % b
    return abs(a)


def bezout(a, b):
    """(g, u, v) avec g = pgcd(a, b) et a·u + b·v == g."""
    r0, u0, v0 = a, 1, 0
    r1, u1, v1 = b, 0, 1
    while r1 != 0:
        q = r0 // r1
        r0, r1 = r1, r0 - q * r1
        u0, u1 = u1, u0 - q * u1
        v0, v1 = v1, v0 - q * v1
    return r0, u0, v0


def inverse_modulaire(a, m):
    """x dans [0, m) avec a·x ≡ 1 (mod m), ou None."""
    g, u, _ = bezout(a % m, m)
    if g != 1:
        return None
    return u % m


def puissance_modulaire(a, e, m):
    """a^e mod m, en O(log e) multiplications."""
    resultat = 1 % m
    base = a % m
    while e > 0:
        if e & 1:
            resultat = resultat * base % m
        base = base * base % m
        e >>= 1
    return resultat
