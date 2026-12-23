"""Routage des colis vers les quais du centre de tri."""


class CentreDeTri:
    def __init__(self, nb_quais):
        raise NotImplementedError

    def ajouter_regle(self, prefixe, g, d):
        raise NotImplementedError

    def retirer_regle(self, prefixe):
        raise NotImplementedError

    def plage(self, code):
        raise NotImplementedError

    def affecter(self, code, colis=1):
        raise NotImplementedError

    def liberer(self, quai, colis):
        raise NotImplementedError

    def charge(self, quai):
        raise NotImplementedError

    def total(self, g, d):
        raise NotImplementedError
