"""Boucles et pièges du réseau à sens unique."""

PAS_VU, EN_COURS, TERMINE = 0, 1, 2


def _sommets(rues):
    tous = dict.fromkeys(rues)
    for destinations in rues.values():
        tous.update(dict.fromkeys(destinations))
    return list(tous)


def trouver_boucle(rues):
    etat = {s: PAS_VU for s in _sommets(rues)}
    for depart in etat:
        if etat[depart] != PAS_VU:
            continue
        etat[depart] = EN_COURS
        pile = [(depart, iter(rues.get(depart, ())))]  # la pile est le chemin en cours
        while pile:
            sommet, voisins = pile[-1]
            suivant = next(voisins, None)
            if suivant is None:
                etat[sommet] = TERMINE
                pile.pop()
            elif etat[suivant] == EN_COURS:
                chemin = [s for s, _ in pile]
                return chemin[chemin.index(suivant):] + [suivant]
            elif etat[suivant] == PAS_VU:
                etat[suivant] = EN_COURS
                pile.append((suivant, iter(rues.get(suivant, ()))))
    return None


def _atteignables(graphe, depart):
    vus, pile = {depart}, [depart]
    while pile:
        for voisin in graphe.get(pile.pop(), ()):
            if voisin not in vus:
                vus.add(voisin)
                pile.append(voisin)
    return vus


def pieges(rues, depot):
    inverse = {}
    for origine, destinations in rues.items():
        for destination in destinations:
            inverse.setdefault(destination, []).append(origine)
    return sorted(_atteignables(rues, depot) - _atteignables(inverse, depot))
