"""Routage des colis vers les quais du centre de tri."""

INFINI = float("inf")


class CentreDeTri:
    def __init__(self, nb_quais):
        if nb_quais < 1:
            raise ValueError("il faut au moins un quai")
        self.n = n = nb_quais
        # Deux arbres de segments sur les charges : les totaux, et les couples (charge, quai).
        self.sommes = [0] * (2 * n)
        self.minis = [(INFINI, INFINI)] * n + [(0, q) for q in range(n)]
        for i in range(n - 1, 0, -1):
            self.minis[i] = min(self.minis[2 * i], self.minis[2 * i + 1])
        # Un trie des préfixes : chaque nœud est {"enfants": {}, "regle": (g, d) ou None}.
        self.racine = {"enfants": {}, "regle": None}

    # --- Règles de routage (trie) ---

    def ajouter_regle(self, prefixe, g, d):
        if not 0 <= g < d <= self.n:
            raise ValueError(f"plage de quais invalide : [{g}, {d})")
        noeud = self.racine
        for c in prefixe:
            noeud = noeud["enfants"].setdefault(c, {"enfants": {}, "regle": None})
        noeud["regle"] = (g, d)

    def retirer_regle(self, prefixe):
        chemin = [self.racine]
        for c in prefixe:
            suivant = chemin[-1]["enfants"].get(c)
            if suivant is None:
                return False
            chemin.append(suivant)
        if chemin[-1]["regle"] is None:
            return False
        chemin[-1]["regle"] = None
        # Élaguer les nœuds qui ne portent plus rien.
        for i in range(len(prefixe), 0, -1):
            noeud = chemin[i]
            if noeud["regle"] is not None or noeud["enfants"]:
                break
            del chemin[i - 1]["enfants"][prefixe[i - 1]]
        return True

    def plage(self, code):
        noeud = self.racine
        trouvee = noeud["regle"]
        for c in code:
            noeud = noeud["enfants"].get(c)
            if noeud is None:
                break
            if noeud["regle"] is not None:
                trouvee = noeud["regle"]
        return trouvee

    # --- Charges des quais (arbres de segments) ---

    def _ecrire(self, quai, charge):
        i = quai + self.n
        self.sommes[i] = charge
        self.minis[i] = (charge, quai)
        while i > 1:
            i //= 2
            self.sommes[i] = self.sommes[2 * i] + self.sommes[2 * i + 1]
            self.minis[i] = min(self.minis[2 * i], self.minis[2 * i + 1])

    def _moins_charge(self, g, d):
        meilleur = (INFINI, INFINI)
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

    def affecter(self, code, colis=1):
        if colis < 1:
            raise ValueError("au moins un colis")
        plage = self.plage(code)
        if plage is None:
            return None
        quai = self._moins_charge(*plage)
        self._ecrire(quai, self.charge(quai) + colis)
        return quai

    def liberer(self, quai, colis):
        if colis < 1 or colis > self.charge(quai):
            raise ValueError(f"impossible de retirer {colis} colis du quai {quai}")
        self._ecrire(quai, self.charge(quai) - colis)

    def charge(self, quai):
        return self.sommes[quai + self.n]

    def total(self, g, d):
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
