"""Annuaire des adresses de livraison, rangées dans un trie."""


class Annuaire:
    def __init__(self):
        self.racine = self._noeud()

    @staticmethod
    def _noeud():
        return {"enfants": {}, "fin": False, "passages": 0}

    def _descendre(self, prefixe):
        """Le nœud qui épelle ce préfixe, ou None."""
        noeud = self.racine
        for c in prefixe:
            noeud = noeud["enfants"].get(c)
            if noeud is None:
                return None
        return noeud

    def ajouter(self, adresse):
        """Range une adresse ; une adresse déjà rangée n'est pas comptée deux fois."""
        fin = self._descendre(adresse)
        if fin is not None and fin["fin"]:
            return
        noeud = self.racine
        noeud["passages"] += 1
        for c in adresse:
            if c not in noeud["enfants"]:
                noeud["enfants"][c] = self._noeud()
            noeud = noeud["enfants"][c]
            noeud["passages"] += 1
        noeud["fin"] = True

    def compter(self, prefixe):
        """Le nombre d'adresses rangées qui commencent par ce préfixe."""
        noeud = self._descendre(prefixe)
        return noeud["passages"] if noeud else 0

    def noeuds(self):
        """Le nombre de nœuds du trie, racine non comprise."""
        total, pile = 0, [self.racine]
        while pile:
            noeud = pile.pop()
            total += len(noeud["enfants"])
            pile.extend(noeud["enfants"].values())
        return total

    def suggestions(self, prefixe, k):
        """Les k premières adresses, dans l'ordre de tri, qui commencent par ce préfixe."""
        depart = self._descendre(prefixe)
        if depart is None or k <= 0:
            return []
        trouvees = []
        pile = [(depart, prefixe)]
        while pile and len(trouvees) < k:
            noeud, mot = pile.pop()
            if noeud["fin"]:
                trouvees.append(mot)
            for c in sorted(noeud["enfants"], reverse=True):
                pile.append((noeud["enfants"][c], mot + c))
        return trouvees

    def retirer(self, adresse):
        """Retire une adresse ; True si elle était rangée, False sinon."""
        fin = self._descendre(adresse)
        if fin is None or not fin["fin"]:
            return False
        fin["fin"] = False
        noeud = self.racine
        noeud["passages"] -= 1
        for c in adresse:
            enfant = noeud["enfants"][c]
            enfant["passages"] -= 1
            if enfant["passages"] == 0:
                del noeud["enfants"][c]
                return True
            noeud = enfant
        return True
