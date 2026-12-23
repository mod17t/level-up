"""Le réseau de livraison de Volta : secteurs, trajets, tournées et liaisons."""


class Reseau:
    def __init__(self, troncons):
        self.troncons = list(troncons)

    def fermer(self, a, b):
        pass

    def rouvrir(self, a, b):
        pass

    def secteurs(self):
        return []

    def trajet(self, depart, arrivee):
        return None

    def tournee(self, depot, arrets):
        return None

    def liaisons_a_construire(self, candidates):
        return None
