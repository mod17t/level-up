"""Affectation des créneaux de recharge de la nuit."""


def _affectations(robots, creneaux, compatibles, conflits):
    """Génère toutes les affectations valides, dans l'ordre demandé."""
    position = {c: i for i, c in enumerate(creneaux)}
    en_conflit = {r: set() for r in robots}
    for a, b in conflits:
        en_conflit.setdefault(a, set()).add(b)
        en_conflit.setdefault(b, set()).add(a)
    place = {}  # robot → créneau, pour les robots déjà placés
    pris = set()

    def possible(robot, creneau):
        if creneau in pris or creneau not in compatibles.get(robot, position):
            return False
        return all(
            abs(position[place[autre]] - position[creneau]) != 1
            for autre in en_conflit[robot]
            if autre in place
        )

    def explorer(i):
        if i == len(robots):
            yield dict(place)
            return
        robot = robots[i]
        for creneau in creneaux:
            if possible(robot, creneau):
                place[robot] = creneau
                pris.add(creneau)
                yield from explorer(i + 1)
                del place[robot]
                pris.discard(creneau)

    yield from explorer(0)


def affecter(robots, creneaux, compatibles, conflits):
    return next(_affectations(robots, creneaux, compatibles, conflits), None)


def nombre_d_affectations(robots, creneaux, compatibles, conflits):
    return sum(1 for _ in _affectations(robots, creneaux, compatibles, conflits))
