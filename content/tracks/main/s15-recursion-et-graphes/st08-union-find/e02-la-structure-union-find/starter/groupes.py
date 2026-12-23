"""Groupes de carrefours reliés, au fil des réouvertures."""


class UnionFind:
    def __init__(self, elements):
        self.parent = {e: e for e in elements}
        self.taille = {e: 1 for e in elements}
        self.groupes = len(self.parent)

    def trouver(self, x):
        """La racine du groupe de x."""
        while self.parent[x] != x:
            x = self.parent[x]
        return x

    def unir(self, a, b):
        return False

    def meme_groupe(self, a, b):
        return False

    def taille_du_groupe(self, x):
        return 1


def liaisons_redondantes(carrefours, liaisons):
    return []
