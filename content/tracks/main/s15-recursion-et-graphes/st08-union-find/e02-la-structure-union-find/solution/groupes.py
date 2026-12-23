"""Groupes de carrefours reliés, au fil des réouvertures."""


class UnionFind:
    def __init__(self, elements):
        self.parent = {e: e for e in elements}
        self.taille = {e: 1 for e in elements}
        self.groupes = len(self.parent)

    def trouver(self, x):
        """La racine du groupe de x."""
        racine = x
        while self.parent[racine] != racine:
            racine = self.parent[racine]
        while self.parent[x] != racine:
            self.parent[x], x = racine, self.parent[x]
        return racine

    def unir(self, a, b):
        ra, rb = self.trouver(a), self.trouver(b)
        if ra == rb:
            return False
        if self.taille[ra] < self.taille[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.taille[ra] += self.taille[rb]
        self.groupes -= 1
        return True

    def meme_groupe(self, a, b):
        return self.trouver(a) == self.trouver(b)

    def taille_du_groupe(self, x):
        return self.taille[self.trouver(x)]


def liaisons_redondantes(carrefours, liaisons):
    uf = UnionFind(carrefours)
    return [(a, b) for a, b in liaisons if not uf.unir(a, b)]
