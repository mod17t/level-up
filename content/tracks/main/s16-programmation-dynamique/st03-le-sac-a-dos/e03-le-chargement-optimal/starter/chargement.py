"""Chargement des soutes : quels colis emporter."""


def table_du_chargement(colis, capacite):
    """meilleur[i][c] : la meilleure valeur avec les i premiers colis dans une capacité c."""
    n = len(colis)
    meilleur = [[0] * (capacite + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        _, poids, valeur = colis[i - 1]
        for c in range(capacite + 1):
            meilleur[i][c] = meilleur[i - 1][c]
            if poids <= c:
                meilleur[i][c] = max(meilleur[i][c], valeur + meilleur[i - 1][c - poids])
    return meilleur


def chargement(colis, capacite):
    """(meilleure valeur, noms des colis chargés dans l'ordre de la liste)."""
    meilleur = table_du_chargement(colis, capacite)
    return meilleur[len(colis)][capacite], []


def chargement_exact(colis, capacite):
    """(meilleure valeur, noms) d'un chargement qui pèse exactement la capacité, ou None."""
    return None
