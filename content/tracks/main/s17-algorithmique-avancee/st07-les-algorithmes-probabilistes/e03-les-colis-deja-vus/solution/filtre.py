"""Filtre de Bloom des colis déjà scannés."""
import hashlib
import math


class FiltreDeBloom:
    def __init__(self, taille, nb_hachages):
        if taille < 1 or nb_hachages < 1:
            raise ValueError("il faut au moins une case et une fonction de hachage")
        self.taille = taille
        self.nb_hachages = nb_hachages
        self.bits = bytearray((taille + 7) // 8)   # la case p est le bit p % 8 de l'octet p // 8
        self.ajouts = 0

    def positions(self, code):
        """Les nb_hachages cases du code, stables d'un lancement à l'autre."""
        empreinte = hashlib.blake2b(code.encode(), digest_size=16).digest()
        h1 = int.from_bytes(empreinte[:8], "big")
        h2 = int.from_bytes(empreinte[8:], "big") | 1
        return [(h1 + i * h2) % self.taille for i in range(self.nb_hachages)]

    def ajouter(self, code):
        """Met à 1 toutes les cases du code."""
        for p in self.positions(code):
            self.bits[p >> 3] |= 1 << (p & 7)
        self.ajouts += 1

    def peut_contenir(self, code):
        """False si le code n'a certainement jamais été ajouté, True sinon."""
        return all(self.bits[p >> 3] >> (p & 7) & 1 for p in self.positions(code))

    def taux_estime(self):
        """Taux de faux positifs attendu après les ajouts faits jusqu'ici."""
        if self.ajouts == 0:
            return 0.0
        return (1 - math.exp(-self.nb_hachages * self.ajouts / self.taille)) ** self.nb_hachages


def taille_conseillee(n, taux):
    """(taille, nb_hachages) pour ranger n codes avec ce taux de faux positifs."""
    if n < 1 or not 0 < taux < 1:
        raise ValueError("il faut au moins un code et un taux strictement entre 0 et 1")
    taille = math.ceil(-n * math.log(taux) / math.log(2) ** 2)
    return taille, max(1, round(taille / n * math.log(2)))
