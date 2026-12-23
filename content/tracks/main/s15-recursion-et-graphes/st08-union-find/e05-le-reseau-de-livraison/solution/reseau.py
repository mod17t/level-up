"""Le réseau de livraison de Volta : secteurs, trajets, tournées et liaisons."""

import heapq


class _UnionFind:
    def __init__(self, elements):
        self.parent = {e: e for e in elements}
        self.taille = {e: 1 for e in elements}
        self.groupes = len(self.parent)

    def trouver(self, x):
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


class Reseau:
    def __init__(self, troncons):
        self._troncons = []
        self._carrefours = {}
        for a, b, metres in troncons:
            if metres <= 0:
                raise ValueError(f"tronçon {a}-{b} : longueur impossible ({metres} m)")
            self._troncons.append((a, b, metres))
            self._carrefours.setdefault(a, None)
            self._carrefours.setdefault(b, None)
        self._fermes = set()

    # --- Fermetures ---

    def _paire(self, a, b):
        paire = frozenset((a, b))
        if not any(frozenset((x, y)) == paire for x, y, _ in self._troncons):
            raise ValueError(f"aucun tronçon entre {a} et {b}")
        return paire

    def fermer(self, a, b):
        self._fermes.add(self._paire(a, b))

    def rouvrir(self, a, b):
        self._fermes.discard(self._paire(a, b))

    def _graphe(self):
        """Carrefour → {voisin : mètres du plus court tronçon ouvert}."""
        graphe = {c: {} for c in self._carrefours}
        for a, b, metres in self._troncons:
            if frozenset((a, b)) in self._fermes:
                continue
            if metres < graphe[a].get(b, float("inf")):
                graphe[a][b] = graphe[b][a] = metres
        return graphe

    # --- Secteurs ---

    def secteurs(self):
        uf = _UnionFind(self._carrefours)
        for a, voisins in self._graphe().items():
            for b in voisins:
                uf.unir(a, b)
        groupes = {}
        for c in self._carrefours:
            groupes.setdefault(uf.trouver(c), []).append(c)
        return sorted(sorted(g) for g in groupes.values())

    # --- Trajets ---

    def _dijkstra(self, graphe, depart, arrivee=None):
        """Meilleure clé (mètres, tronçons, chemin) vers chaque carrefour, ou seulement jusqu'à l'arrivée."""
        meilleur = {depart: (0, 0, [depart])}
        tas = [(0, 0, [depart])]
        definitifs = {}
        while tas:
            cle = heapq.heappop(tas)
            sommet = cle[2][-1]
            if cle > meilleur[sommet]:
                continue
            definitifs[sommet] = cle
            if sommet == arrivee:
                break
            metres, nombre, chemin = cle
            for voisin, longueur in graphe[sommet].items():
                candidat = (metres + longueur, nombre + 1, chemin + [voisin])
                if voisin not in meilleur or candidat < meilleur[voisin]:
                    meilleur[voisin] = candidat
                    heapq.heappush(tas, candidat)
        return definitifs

    def trajet(self, depart, arrivee):
        if depart not in self._carrefours or arrivee not in self._carrefours:
            return None
        trouve = self._dijkstra(self._graphe(), depart, arrivee).get(arrivee)
        return None if trouve is None else (trouve[0], trouve[2])

    # --- Tournée ---

    def tournee(self, depot, arrets):
        arrets = sorted(arrets)  # explorer les ordres dans l'ordre croissant : à égalité, le premier trouvé est le plus petit
        if not arrets:
            return 0, []
        if depot not in self._carrefours or any(a not in self._carrefours for a in arrets):
            return None
        graphe = self._graphe()
        points = [depot] + arrets
        distance = {p: {q: cle[0] for q, cle in self._dijkstra(graphe, p).items()} for p in points}
        if any(a not in distance[depot] for a in arrets):
            return None

        meilleur = {"metres": float("inf"), "ordre": None}
        ordre, restants = [], set(arrets)

        def explorer(position, parcouru):
            if parcouru >= meilleur["metres"]:
                return  # élagage : déjà au moins aussi long que la meilleure tournée
            if not restants:
                total = parcouru + distance[position][depot]
                if total < meilleur["metres"]:
                    meilleur["metres"], meilleur["ordre"] = total, list(ordre)
                return
            for arret in arrets:
                if arret in restants:
                    restants.remove(arret)
                    ordre.append(arret)
                    explorer(arret, parcouru + distance[position][arret])
                    ordre.pop()
                    restants.add(arret)

        explorer(depot, 0)
        return meilleur["metres"], meilleur["ordre"]

    # --- Liaisons ---

    def liaisons_a_construire(self, candidates):
        candidates = list(candidates)
        for a, b, _ in candidates:
            if a not in self._carrefours or b not in self._carrefours:
                raise ValueError(f"liaison {a}-{b} : carrefour hors du réseau")
        uf = _UnionFind(self._carrefours)
        for a, voisins in self._graphe().items():
            for b in voisins:
                uf.unir(a, b)
        total, retenues = 0, []
        for a, b, cout in sorted(candidates, key=lambda liaison: liaison[2]):  # tri stable
            if uf.groupes == 1:
                break
            if uf.unir(a, b):
                total += cout
                retenues.append((a, b, cout))
        return (total, retenues) if uf.groupes <= 1 else None
