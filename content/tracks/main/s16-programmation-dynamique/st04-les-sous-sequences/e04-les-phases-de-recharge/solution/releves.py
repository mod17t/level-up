"""Phases de recharge dans les relevés de batterie."""


def remonter(releves, precedent, i):
    """Les valeurs de la sous-séquence qui se termine en i, en suivant les précédents."""
    valeurs = []
    while i is not None:
        valeurs.append(releves[i])
        i = precedent[i]
    return valeurs[::-1]


def recharge_lente(releves, ecart_max):
    """Une plus longue sous-séquence strictement croissante dont chaque hausse vaut au plus ecart_max."""
    if not releves:
        return []
    fin = [1] * len(releves)
    precedent = [None] * len(releves)
    for i in range(len(releves)):
        for j in range(i):
            if 0 < releves[i] - releves[j] <= ecart_max and fin[j] + 1 > fin[i]:
                fin[i], precedent[i] = fin[j] + 1, j
    return remonter(releves, precedent, fin.index(max(fin)))


def recharge_la_plus_forte(releves):
    """(somme, sous-séquence) strictement croissante de somme maximale."""
    if not releves:
        return 0, []
    somme = list(releves)
    precedent = [None] * len(releves)
    for i in range(len(releves)):
        for j in range(i):
            if releves[j] < releves[i] and somme[j] + releves[i] > somme[i]:
                somme[i], precedent[i] = somme[j] + releves[i], j
    meilleur = somme.index(max(somme))
    return somme[meilleur], remonter(releves, precedent, meilleur)
