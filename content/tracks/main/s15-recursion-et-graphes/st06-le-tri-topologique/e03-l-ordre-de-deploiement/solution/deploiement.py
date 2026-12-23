"""Ordre de déploiement des modules des robots."""

import heapq


def _graphe(dependances):
    """Degré entrant et suivants de chaque module, y compris ceux qui ne sont que des dépendances."""
    restant, suivants = {}, {}
    for module, deps in dependances.items():
        restant.setdefault(module, 0)
        suivants.setdefault(module, [])
        for d in deps:
            restant.setdefault(d, 0)
            suivants.setdefault(d, []).append(module)
            restant[module] += 1
    return restant, suivants


def _bloques(restant, deployes):
    if len(deployes) < len(restant):
        bloques = sorted(set(restant) - set(deployes))
        raise ValueError("modules bloqués : " + ", ".join(bloques))


def ordre_de_deploiement(dependances):
    restant, suivants = _graphe(dependances)
    prets = [m for m, n in restant.items() if n == 0]
    heapq.heapify(prets)
    ordre = []
    while prets:
        m = heapq.heappop(prets)
        ordre.append(m)
        for s in suivants[m]:
            restant[s] -= 1
            if restant[s] == 0:
                heapq.heappush(prets, s)
    _bloques(restant, ordre)
    return ordre


def vagues(dependances):
    restant, suivants = _graphe(dependances)
    vague = sorted(m for m, n in restant.items() if n == 0)
    resultat, deployes = [], []
    while vague:
        resultat.append(vague)
        deployes += vague
        prochaine = []
        for m in vague:
            for s in suivants[m]:
                restant[s] -= 1
                if restant[s] == 0:
                    prochaine.append(s)
        vague = sorted(prochaine)
    _bloques(restant, deployes)
    return resultat


def a_redeployer(dependances, module):
    ordre = ordre_de_deploiement(dependances)
    _, suivants = _graphe(dependances)
    if module not in suivants:
        return []
    touches, pile = set(), [module]
    while pile:
        for s in suivants[pile.pop()]:
            if s not in touches:
                touches.add(s)
                pile.append(s)
    return [m for m in ordre if m in touches]
