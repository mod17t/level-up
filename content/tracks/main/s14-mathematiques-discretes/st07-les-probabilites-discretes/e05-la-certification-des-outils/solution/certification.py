"""Répondre avec une preuve, et vérifier les preuves."""
from fractions import Fraction


def inverse_certifie(a, m):
    # Euclide étendu sans récursion : r = a·u + m·v à chaque instant
    r0, u0 = a % m, 1
    r1, u1 = m, 0
    while r1:
        q = r0 // r1
        r0, r1 = r1, r0 - q * r1
        u0, u1 = u1, u0 - q * u1
    if r0 == 1:
        return ("inverse", u0 % m)
    return ("diviseur", r0)          # r0 = pgcd(a, m) > 1 divise a et m


def verifie_equipes(n, incompatibles, reponse):
    if not isinstance(reponse, tuple) or len(reponse) != 2:
        return False
    sorte, valeur = reponse
    if not isinstance(valeur, list):
        return False
    if sorte == "equipes":
        if len(valeur) != n or any(c != 0 and c != 1 for c in valeur):
            return False
        return all(valeur[u] != valeur[v] for u, v in incompatibles)
    if sorte == "cycle":
        k = len(valeur)
        if k % 2 == 0:
            return False
        paires = set()
        for u, v in incompatibles:
            paires.add((u, v))
            paires.add((v, u))
        # chaque pas change de camp : après un nombre impair de pas, on ne peut pas être revenu au départ
        return all((valeur[i], valeur[(i + 1) % k]) in paires for i in range(k))
    return False


def chance_equipes_valides(n, incompatibles):
    voisins = [[] for _ in range(n)]
    for u, v in incompatibles:
        voisins[u].append(v)
        voisins[v].append(u)
    camp = [-1] * n
    morceaux = 0
    for depart in range(n):
        if camp[depart] != -1:
            continue
        morceaux += 1
        camp[depart] = 0
        pile = [depart]
        while pile:
            u = pile.pop()
            for v in voisins[u]:
                if camp[v] == -1:
                    camp[v] = 1 - camp[u]
                    pile.append(v)
                elif camp[v] == camp[u]:
                    return Fraction(0)
    # deux répartitions valides par morceau, parmi 2ⁿ répartitions équiprobables
    return Fraction(2 ** morceaux, 2 ** n)
