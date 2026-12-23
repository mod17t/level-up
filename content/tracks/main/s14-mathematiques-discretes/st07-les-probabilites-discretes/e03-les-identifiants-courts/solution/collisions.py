"""Collisions d'identifiants courts."""
from fractions import Fraction


def collisions_moyennes(n, q):
    # une indicatrice par paire de colis, d'espérance 1/q
    return Fraction(n * (n - 1) // 2, q)


def probabilite_collision(n, q):
    # aucune collision : q (q - 1) … (q - n + 1) affectations sur q^n
    favorables = 1
    for i in range(n):
        favorables *= max(q - i, 0)
    return 1 - Fraction(favorables, q ** n)


def premier_risque(q, seuil):
    sans_collision = 1.0
    n = 0
    while 1 - sans_collision < seuil:
        sans_collision *= 1 - n / q        # le colis n + 1 évite les n identifiants déjà pris
        n += 1
    return n


def attente_complete(q):
    return sum((Fraction(q, q - i) for i in range(q)), Fraction(0))
