"""Placement des bornes de recharge aux carrefours."""


def bornes_exactes(n, rues, limite=12):
    """Un plus petit placement, en liste triée, quand un placement d'au plus `limite` bornes existe."""
    rues = [(u, v) for u, v in rues]

    def chercher(posees, k):
        """Un placement qui complète `posees` avec au plus k bornes de plus, ou None."""
        for u, v in rues:
            if u not in posees and v not in posees:
                break
        else:
            return posees
        if k == 0:
            return None
        for b in (u, v):        # la rue (u, v) impose u ou v
            trouve = chercher(posees | {b}, k - 1)
            if trouve is not None:
                return trouve
        return None

    for k in range(limite + 1):     # k croissant : le premier trouvé est le plus petit
        trouve = chercher(frozenset(), k)
        if trouve is not None:
            return sorted(trouve)
    raise ValueError("aucun placement d'au plus %d bornes" % limite)


def bornes_approchees(n, rues):
    """Un placement d'au plus deux fois le minimum, en O(n + m), en liste triée."""
    posees = [False] * n
    for u, v in rues:
        if not posees[u] and not posees[v]:
            posees[u] = posees[v] = True
    return [c for c in range(n) if posees[c]]
