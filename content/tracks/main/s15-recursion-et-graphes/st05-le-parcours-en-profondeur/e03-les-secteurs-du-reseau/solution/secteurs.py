"""Secteurs du réseau de Volta."""


def atteignables(graphe, depart):
    """Ensemble des carrefours qu'un robot peut atteindre depuis le départ."""
    vus = {depart}
    pile = [depart]
    while pile:
        sommet = pile.pop()
        for voisin in graphe[sommet]:
            if voisin not in vus:
                vus.add(voisin)
                pile.append(voisin)
    return vus


def secteurs(graphe):
    ranges, resultat = set(), []
    for depart in graphe:
        if depart not in ranges:
            secteur = atteignables(graphe, depart)
            ranges |= secteur
            resultat.append(sorted(secteur))
    return sorted(resultat)


def sont_relies(graphe, a, b):
    return b in atteignables(graphe, a)


def trottoirs_a_construire(graphe):
    return max(len(secteurs(graphe)) - 1, 0)
