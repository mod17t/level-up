"""Correction des adresses saisies à la main."""


def distance(a, b):
    """Distance d'édition entre a et b."""
    precedente = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        courante = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                courante[j] = precedente[j - 1]
            else:
                courante[j] = 1 + min(precedente[j], courante[j - 1], precedente[j - 1])
        precedente = courante
    return precedente[len(b)]


def distance_bornee(a, b, limite):
    """La distance entre a et b si elle vaut au plus limite, sinon None."""
    return None


def corrections(saisie, adresses, limite):
    """Les adresses à distance au plus limite de la saisie, de la plus proche à la plus lointaine."""
    return []
