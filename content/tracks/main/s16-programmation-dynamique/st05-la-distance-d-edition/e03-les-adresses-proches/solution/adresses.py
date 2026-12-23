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
    if abs(len(a) - len(b)) > limite:
        return None
    precedente = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        courante = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                courante[j] = precedente[j - 1]
            else:
                courante[j] = 1 + min(precedente[j], courante[j - 1], precedente[j - 1])
        if min(courante) > limite:
            return None
        precedente = courante
    return precedente[len(b)] if precedente[len(b)] <= limite else None


def corrections(saisie, adresses, limite):
    """Les adresses à distance au plus limite de la saisie, de la plus proche à la plus lointaine."""
    trouvees = []
    for rang, adresse in enumerate(adresses):
        d = distance_bornee(saisie, adresse, limite)
        if d is not None:
            trouvees.append((d, rang, adresse))
    trouvees.sort()
    return [(adresse, d) for d, _, adresse in trouvees]
