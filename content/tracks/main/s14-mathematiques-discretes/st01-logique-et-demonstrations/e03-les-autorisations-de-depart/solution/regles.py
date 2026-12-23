"""Moteur de règles de Volta : déductions et preuves."""
from collections import defaultdict, deque


def _deduire(regles, faits):
    """Chaînage avant en temps linéaire. Renvoie, pour chaque fait déduit, (rang de déduction, règle)."""
    manquantes = []
    attentes = defaultdict(list)          # fait -> règles qui l'attendent en prémisse
    connus = set(faits)
    origine = {}
    a_traiter = deque()
    rang = 0

    def apprendre(fait, r):
        nonlocal rang
        if fait not in connus:
            connus.add(fait)
            origine[fait] = (rang, r)
            rang += 1
            a_traiter.append(fait)

    for r, (premisses, conclusion) in enumerate(regles):
        inconnues = set(premisses) - connus
        manquantes.append(len(inconnues))
        for p in inconnues:
            attentes[p].append(r)
    for r, (_, conclusion) in enumerate(regles):
        if manquantes[r] == 0:
            apprendre(conclusion, r)
    while a_traiter:
        fait = a_traiter.popleft()
        for r in attentes.pop(fait, ()):
            manquantes[r] -= 1
            if manquantes[r] == 0:
                apprendre(regles[r][1], r)
    return connus, origine


def consequences(regles, faits):
    """Tous les faits qui se déduisent des règles à partir des faits de départ."""
    connus, _ = _deduire(regles, faits)
    return connus


def preuve(regles, faits, but):
    """Indices de règles qui établissent but, [] s'il est déjà connu, None s'il ne peut pas l'être."""
    if but in faits:
        return []
    connus, origine = _deduire(regles, faits)
    if but not in connus:
        return None
    utiles = {}                            # règle -> rang de déduction de sa conclusion
    pile = [but]
    vus = {but}
    while pile:
        fait = pile.pop()
        if fait not in origine:            # fait de départ
            continue
        rang, r = origine[fait]
        utiles[r] = rang
        for p in regles[r][0]:
            if p not in vus:
                vus.add(p)
                pile.append(p)
    return sorted(utiles, key=utiles.get)
