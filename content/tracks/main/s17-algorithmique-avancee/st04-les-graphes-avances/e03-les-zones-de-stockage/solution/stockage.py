"""Câblage et zones des bornes de recharge du centre de tri."""


class UnionFind:
    def __init__(self, n):
        self.chef = list(range(n))
        self.taille = [1] * n

    def racine(self, x):
        while self.chef[x] != x:
            self.chef[x] = self.chef[self.chef[x]]
            x = self.chef[x]
        return x

    def unir(self, a, b):
        """Fusionne les groupes de a et b ; False s'ils étaient déjà fusionnés."""
        ra, rb = self.racine(a), self.racine(b)
        if ra == rb:
            return False
        if self.taille[ra] < self.taille[rb]:
            ra, rb = rb, ra
        self.chef[rb] = ra
        self.taille[ra] += self.taille[rb]
        return True


def liaisons(bornes):
    """Toutes les paires (longueur, i, j) avec i < j, triées."""
    return sorted(
        (abs(x1 - x2) + abs(y1 - y2), i, j)
        for i, (x1, y1) in enumerate(bornes)
        for j, (x2, y2) in enumerate(bornes)
        if i < j
    )


def cablage(bornes):
    """Longueur totale minimale de câble pour relier toutes les bornes."""
    groupes = UnionFind(len(bornes))
    total, acceptees = 0, 0
    for longueur, i, j in liaisons(bornes):
        if acceptees == len(bornes) - 1:
            break
        if groupes.unir(i, j):
            total += longueur
            acceptees += 1
    return total


def regrouper(bornes, k):
    """(écart, zones) : k zones qui rendent la plus petite distance entre zones la plus grande possible."""
    n = len(bornes)
    if k < 2 or k > n:
        raise ValueError("il faut entre 2 zones et autant de zones que de bornes")
    groupes = UnionFind(n)
    restantes = n
    ecart = None
    for longueur, i, j in liaisons(bornes):
        if groupes.racine(i) == groupes.racine(j):
            continue
        if restantes == k:
            ecart = longueur
            break
        groupes.unir(i, j)
        restantes -= 1
    zones = {}
    for i in range(n):
        zones.setdefault(groupes.racine(i), []).append(i)
    return ecart, sorted(zones.values())
