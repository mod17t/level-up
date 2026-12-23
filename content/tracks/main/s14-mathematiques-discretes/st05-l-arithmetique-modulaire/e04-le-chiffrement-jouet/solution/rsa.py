"""Un RSA jouet, fait pour être cassé. Ne protège rien."""
from math import isqrt


def _inverse(a, m):
    r0, u0, r1, u1 = a % m, 1, m, 0
    while r1:
        q = r0 // r1
        r0, r1 = r1, r0 - q * r1
        u0, u1 = u1, u0 - q * u1
    if r0 != 1:
        raise ValueError(f"{a} n'est pas inversible modulo {m}")
    return u0 % m


def cle_rsa(p, q, e):
    phi = (p - 1) * (q - 1)
    return p * q, _inverse(e, phi)


def chiffrer(m, e, n):
    return pow(m, e, n)


def dechiffrer(c, d, n):
    return pow(c, d, n)


def casser(n, e):
    if n % 2 == 0:
        return cle_rsa(2, n // 2, e)[1]
    for p in range(3, isqrt(n) + 1, 2):
        if n % p == 0:
            return cle_rsa(p, n // p, e)[1]
    raise ValueError("n n'est pas le produit de deux premiers")
