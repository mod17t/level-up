"""Chargement des soutes : quels colis emporter."""

IMPOSSIBLE = float("-inf")


def table_du_chargement(colis, capacite, exact=False):
    """meilleur[i][c] : la meilleure valeur avec les i premiers colis dans une capacité c.

    Avec exact=True, la capacité doit être remplie exactement ; une case inatteignable vaut IMPOSSIBLE.
    """
    n = len(colis)
    meilleur = [[0] * (capacite + 1) for _ in range(n + 1)]
    if exact:
        meilleur[0] = [0] + [IMPOSSIBLE] * capacite
    for i in range(1, n + 1):
        _, poids, valeur = colis[i - 1]
        for c in range(capacite + 1):
            meilleur[i][c] = meilleur[i - 1][c]
            if poids <= c:
                meilleur[i][c] = max(meilleur[i][c], valeur + meilleur[i - 1][c - poids])
    return meilleur


def remonter(colis, meilleur, capacite):
    """Les noms des colis d'un chargement qui atteint meilleur[n][capacite]."""
    noms, c = [], capacite
    for i in range(len(colis), 0, -1):
        if meilleur[i][c] != meilleur[i - 1][c]:
            nom, poids, _ = colis[i - 1]
            noms.append(nom)
            c -= poids
    return noms[::-1]


def chargement(colis, capacite):
    """(meilleure valeur, noms des colis chargés dans l'ordre de la liste)."""
    meilleur = table_du_chargement(colis, capacite)
    return meilleur[len(colis)][capacite], remonter(colis, meilleur, capacite)


def chargement_exact(colis, capacite):
    """(meilleure valeur, noms) d'un chargement qui pèse exactement la capacité, ou None."""
    meilleur = table_du_chargement(colis, capacite, exact=True)
    valeur = meilleur[len(colis)][capacite]
    if valeur == IMPOSSIBLE:
        return None
    return valeur, remonter(colis, meilleur, capacite)
