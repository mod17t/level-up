"""Un RSA jouet, fait pour être cassé. Ne protège rien."""


def cle_rsa(p, q, e):
    raise NotImplementedError


def chiffrer(m, e, n):
    raise NotImplementedError


def dechiffrer(c, d, n):
    raise NotImplementedError


def casser(n, e):
    raise NotImplementedError
