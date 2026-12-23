"""Repérer les tournées enregistrées plusieurs fois."""


def forme_canonique(tournee):
    """La plus petite écriture, dans l'ordre des tuples, parmi toutes les rotations des deux sens."""
    t = tuple(tournee)
    ecritures = []
    for sens in (t, t[::-1]):
        for i in range(len(sens)):
            ecritures.append(sens[i:] + sens[:i])
    return min(ecritures, default=())


def regrouper(tournees):
    groupes = {}
    for i, t in enumerate(tournees):
        groupes.setdefault(forme_canonique(t), []).append(i)
    return sorted(groupes.values(), key=lambda g: g[0])
