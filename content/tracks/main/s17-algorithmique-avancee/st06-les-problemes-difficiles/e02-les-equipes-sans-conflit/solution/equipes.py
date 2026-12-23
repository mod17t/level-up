"""Outils du chantier des bornes et des équipes de robots."""


def plus_grande_equipe(n, conflits):
    """Un plus grand ensemble de robots sans conflit deux à deux, en liste triée. Ne pas modifier."""
    voisins = [set() for _ in range(n)]
    for u, v in conflits:
        voisins[u].add(v)
        voisins[v].add(u)
    meilleure = []

    def chercher(restants, equipe):
        nonlocal meilleure
        if len(equipe) + len(restants) <= len(meilleure):
            return
        if not restants:
            meilleure = sorted(equipe)
            return
        r = max(restants, key=lambda x: len(voisins[x] & restants))
        chercher(restants - voisins[r] - {r}, equipe + [r])   # r dans l'équipe : ses voisins sortent
        if voisins[r] & restants:
            chercher(restants - {r}, equipe)                  # r hors de l'équipe

    chercher(set(range(n)), [])
    return meilleure


def verifier_couverture(n, rues, bornes, k):
    """True si bornes est un placement valable d'au plus k bornes."""
    if len(bornes) > k or len(set(bornes)) != len(bornes):
        return False
    if any(not 0 <= b < n for b in bornes):
        return False
    posees = set(bornes)
    return all(u in posees or v in posees for u, v in rues)


def plus_grand_groupe(n, affinites):
    """Un plus grand groupe de robots liés deux à deux, en liste triée, via plus_grande_equipe."""
    liees = {frozenset(p) for p in affinites}
    # Graphe complémentaire : un « conflit » entre deux robots qui n'ont pas d'affinité.
    conflits = [(u, v) for u in range(n) for v in range(u + 1, n) if frozenset((u, v)) not in liees]
    return plus_grande_equipe(n, conflits)
