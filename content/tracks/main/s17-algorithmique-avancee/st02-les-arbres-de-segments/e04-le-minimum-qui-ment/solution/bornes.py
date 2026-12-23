"""Niveaux de charge des bornes de recharge, et niveau le plus bas d'une rangée."""


class Bornes:
    def __init__(self, niveaux):
        """niveaux[i] est le niveau de la borne i."""
        self.n = n = len(niveaux)
        self.arbre = [float("inf")] * n + list(niveaux)
        for i in range(n - 1, 0, -1):
            self.arbre[i] = min(self.arbre[2 * i], self.arbre[2 * i + 1])

    def niveau(self, borne):
        """Le niveau actuel d'une borne."""
        return self.arbre[borne + self.n]

    def modifier(self, borne, niveau):
        """La borne a désormais ce niveau (plus haut ou plus bas qu'avant)."""
        i = borne + self.n
        self.arbre[i] = niveau
        while i > 1:
            i //= 2
            self.arbre[i] = min(self.arbre[2 * i], self.arbre[2 * i + 1])

    def minimum(self, g, d):
        """Le plus bas niveau des bornes g à d, toutes deux comprises (g <= d)."""
        resultat = float("inf")
        g += self.n
        d += self.n + 1
        while g < d:
            if g % 2 == 1:
                resultat = min(resultat, self.arbre[g])
                g += 1
            if d % 2 == 1:
                d -= 1
                resultat = min(resultat, self.arbre[d])
            g //= 2
            d //= 2
        return resultat
