"""Chargement avec deux contraintes, et réassort des casiers."""


def chargement_double(colis, poids_max, volume_max):
    """(meilleure valeur, noms) sans dépasser ni le poids ni le volume."""
    n = len(colis)
    # meilleur[i][p][v] : meilleure valeur avec les i premiers colis, un poids p et un volume v disponibles
    meilleur = [[[0] * (volume_max + 1) for _ in range(poids_max + 1)]]
    for i in range(1, n + 1):
        _, poids, volume, valeur = colis[i - 1]
        avant = meilleur[i - 1]
        ligne = [rangee[:] for rangee in avant]
        for p in range(poids, poids_max + 1):
            for v in range(volume, volume_max + 1):
                avec = valeur + avant[p - poids][v - volume]
                if avec > ligne[p][v]:
                    ligne[p][v] = avec
        meilleur.append(ligne)

    noms, p, v = [], poids_max, volume_max
    for i in range(n, 0, -1):
        if meilleur[i][p][v] != meilleur[i - 1][p][v]:
            nom, poids, volume, _ = colis[i - 1]
            noms.append(nom)
            p, v = p - poids, v - volume
    return meilleur[n][poids_max][volume_max], noms[::-1]


def reassort(modeles, capacite):
    """(meilleure valeur, {nom: quantité}) avec autant d'exemplaires de chaque modèle que voulu."""
    meilleur = [0] * (capacite + 1)
    dernier = [None] * (capacite + 1)       # indice du modèle ajouté en dernier pour atteindre meilleur[c]
    for c in range(1, capacite + 1):
        meilleur[c] = meilleur[c - 1]
        dernier[c] = None
        for k, (_, poids, valeur) in enumerate(modeles):
            if poids <= c and valeur + meilleur[c - poids] > meilleur[c]:
                meilleur[c] = valeur + meilleur[c - poids]
                dernier[c] = k

    quantites, c = {}, capacite
    while c > 0:
        k = dernier[c]
        if k is None:
            c -= 1
            continue
        nom, poids, _ = modeles[k]
        quantites[nom] = quantites.get(nom, 0) + 1
        c -= poids
    return meilleur[capacite], quantites
