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
    raise NotImplementedError


def regrouper(bornes, k):
    """(écart, zones) : k zones qui rendent la plus petite distance entre zones la plus grande possible."""
    raise NotImplementedError
