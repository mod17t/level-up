"""Charges des quais du centre de tri : totaux et quai le moins chargé d'une zone."""


class Quais:
    def __init__(self, charges):
        self.n = n = len(charges)
        self.sommes = [0] * n + list(charges)
        self.minis = [(float("inf"), float("inf"))] * n + [(c, q) for q, c in enumerate(charges)]
        for i in range(n - 1, 0, -1):
            self.sommes[i] = self.sommes[2 * i] + self.sommes[2 * i + 1]
            self.minis[i] = min(self.minis[2 * i], self.minis[2 * i + 1])

    def charge(self, quai):
        """La charge actuelle d'un quai."""
        return self.sommes[quai + self.n]

    def total(self, g, d):
        """Le nombre total de colis sur les quais g <= quai < d."""
        resultat = 0
        g += self.n
        d += self.n
        while g < d:
            if g % 2 == 1:
                resultat += self.sommes[g]
                g += 1
            if d % 2 == 1:
                d -= 1
                resultat += self.sommes[d]
            g //= 2
            d //= 2
        return resultat

    def charger(self, quai, colis):
        """Ajoute des colis à un quai (un nombre négatif en retire)."""
        nouvelle = self.charge(quai) + colis
        if nouvelle < 0:
            raise ValueError(f"le quai {quai} n'a que {self.charge(quai)} colis")
        i = quai + self.n
        self.sommes[i] = nouvelle
        self.minis[i] = (nouvelle, quai)
        while i > 1:
            i //= 2
            self.sommes[i] = self.sommes[2 * i] + self.sommes[2 * i + 1]
            self.minis[i] = min(self.minis[2 * i], self.minis[2 * i + 1])

    def moins_charge(self, g, d):
        """Le quai le moins chargé parmi g <= quai < d ; le plus petit numéro à charge égale."""
        if g >= d:
            raise ValueError("la plage de quais est vide")
        meilleur = (float("inf"), float("inf"))
        g += self.n
        d += self.n
        while g < d:
            if g % 2 == 1:
                meilleur = min(meilleur, self.minis[g])
                g += 1
            if d % 2 == 1:
                d -= 1
                meilleur = min(meilleur, self.minis[d])
            g //= 2
            d //= 2
        return meilleur[1]
