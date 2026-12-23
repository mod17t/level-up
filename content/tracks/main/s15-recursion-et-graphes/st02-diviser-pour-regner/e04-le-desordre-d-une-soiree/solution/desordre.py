def _trier_et_compter(v):
    """Renvoie (v trié, nombre de paires inversées dans v)."""
    if len(v) <= 1:
        return v, 0
    m = len(v) // 2
    gauche, a = _trier_et_compter(v[:m])
    droite, b = _trier_et_compter(v[m:])
    fusion, i, j, croisees = [], 0, 0, 0
    while i < len(gauche) and j < len(droite):
        if gauche[i] <= droite[j]:
            fusion.append(gauche[i])
            i += 1
        else:
            # droite[j] passe devant gauche[i:], qui sont tous plus grands (gauche est triée).
            fusion.append(droite[j])
            croisees += len(gauche) - i
            j += 1
    fusion += gauche[i:]
    fusion += droite[j:]
    return fusion, a + b + croisees


def desordre(codes):
    """Nombre de paires (i, j), i < j, avec codes[i] > codes[j]."""
    return _trier_et_compter(list(codes))[1]


def soiree_la_plus_desordonnee(soirees):
    """Nom de la soirée au plus grand désordre (le plus petit nom à égalité), ou None."""
    meilleur, record = None, -1
    for nom in sorted(soirees):
        d = desordre(soirees[nom])
        if d > record:
            meilleur, record = nom, d
    return meilleur
