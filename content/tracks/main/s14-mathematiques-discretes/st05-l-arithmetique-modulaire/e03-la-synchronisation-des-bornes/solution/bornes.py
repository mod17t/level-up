"""Synchroniser les bornes : restes chinois."""


def _bezout(a, b):
    r0, u0, r1, u1 = a, 1, b, 0
    while r1:
        q = r0 // r1
        r0, r1 = r1, r0 - q * r1
        u0, u1 = u1, u0 - q * u1
    return r0, u0                      # g = pgcd(a, b) et a·u0 ≡ g (mod b)


def restes_chinois(congruences):
    """(x, M) avec M le PPCM des modules et x la plus petite solution >= 0, ou None."""
    x, M = 0, 1
    for r, m in congruences:
        # x + M·t ≡ r (mod m)  ⟺  M·t ≡ r - x (mod m)
        g, u = _bezout(M, m)
        if (r - x) % g != 0:
            return None
        t = (r - x) // g * u % (m // g)
        x += M * t
        M = M // g * m
        x %= M
    return x, M
