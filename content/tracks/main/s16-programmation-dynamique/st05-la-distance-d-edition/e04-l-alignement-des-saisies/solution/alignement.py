"""Alignement d'une saisie sur une adresse connue."""

COUTS_UNITAIRES = {"inserer": 1, "supprimer": 1, "remplacer": 1}


def table_des_couts(a, b, couts):
    """d[i][j] : le coût minimal pour transformer a[:i] en b[:j]."""
    ins, sup, rem = couts["inserer"], couts["supprimer"], couts["remplacer"]
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        d[i][0] = i * sup
    for j in range(1, len(b) + 1):
        d[0][j] = j * ins
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            diagonale = d[i - 1][j - 1] + (0 if a[i - 1] == b[j - 1] else rem)
            d[i][j] = min(diagonale, d[i - 1][j] + sup, d[i][j - 1] + ins)
    return d


def aligner(a, b, couts=COUTS_UNITAIRES):
    """(coût minimal, ligne_a, ligne_b) : les deux chaînes alignées, avec - pour un caractère absent."""
    d = table_des_couts(a, b, couts)
    haut, bas = [], []
    i, j = len(a), len(b)
    while i > 0 or j > 0:
        if i > 0 and j > 0 and d[i][j] == d[i - 1][j - 1] + (0 if a[i - 1] == b[j - 1] else couts["remplacer"]):
            haut.append(a[i - 1])
            bas.append(b[j - 1])
            i, j = i - 1, j - 1
        elif i > 0 and d[i][j] == d[i - 1][j] + couts["supprimer"]:
            haut.append(a[i - 1])
            bas.append("-")
            i -= 1
        else:
            haut.append("-")
            bas.append(b[j - 1])
            j -= 1
    return d[len(a)][len(b)], "".join(reversed(haut)), "".join(reversed(bas))


def meilleure_adresse(saisie, adresses, couts=COUTS_UNITAIRES):
    """(adresse, coût) de l'adresse la moins chère à atteindre depuis la saisie, ou None."""
    meilleure = None
    for adresse in adresses:
        cout = table_des_couts(saisie, adresse, couts)[len(saisie)][len(adresse)]
        if meilleure is None or cout < meilleure[1]:
            meilleure = (adresse, cout)
    return meilleure
