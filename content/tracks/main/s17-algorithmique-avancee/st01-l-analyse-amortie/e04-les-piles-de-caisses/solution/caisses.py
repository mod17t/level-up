"""Les colonnes de caisses du centre de tri."""


def portee(hauteurs):
    """Pour chaque colonne, le nombre de colonnes consécutives jusqu'à elle, aucune plus haute qu'elle."""
    resultat = []
    pile = []  # indices de hauteurs strictement décroissantes : les seules qui peuvent encore arrêter un regard
    for i, h in enumerate(hauteurs):
        while pile and hauteurs[pile[-1]] <= h:
            pile.pop()
        resultat.append(i - pile[-1] if pile else i + 1)
        pile.append(i)
    return resultat


def plus_grand_rectangle(hauteurs):
    """Aire du plus grand rectangle dessinable sur la face des caisses."""
    meilleur = 0
    pile = []  # (début, hauteur) : rectangles encore ouverts, hauteurs croissantes
    for i, h in enumerate(hauteurs + [0]):
        debut = i
        while pile and pile[-1][1] >= h:
            debut, haut = pile.pop()
            meilleur = max(meilleur, haut * (i - debut))
        pile.append((debut, h))
    return meilleur
