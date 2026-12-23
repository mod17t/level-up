"""Alignement d'une saisie sur une adresse connue."""

COUTS_UNITAIRES = {"inserer": 1, "supprimer": 1, "remplacer": 1}


def aligner(a, b, couts=COUTS_UNITAIRES):
    """(coût minimal, ligne_a, ligne_b) : les deux chaînes alignées, avec - pour un caractère absent."""
    return 0, a, b


def meilleure_adresse(saisie, adresses, couts=COUTS_UNITAIRES):
    """(adresse, coût) de l'adresse la moins chère à atteindre depuis la saisie, ou None."""
    return None
