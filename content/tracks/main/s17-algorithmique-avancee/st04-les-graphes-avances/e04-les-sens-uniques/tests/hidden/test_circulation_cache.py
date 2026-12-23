import random
import unittest

from circulation import passages_a_ouvrir, zones, zones_sans_sortie


def zones_directes(n, rues):
    voisins = [[] for _ in range(n)]
    for a, b in rues:
        voisins[a].append(b)
    atteint = []
    for s in range(n):
        vus, pile = {s}, [s]
        while pile:
            for v in voisins[pile.pop()]:
                if v not in vus:
                    vus.add(v)
                    pile.append(v)
        atteint.append(vus)
    groupes = {}
    for s in range(n):
        groupes.setdefault(frozenset(t for t in atteint[s] if s in atteint[t]), []).append(s)
    return sorted(groupes.values())


def passages_essais(n, rues):
    """Le plus petit nombre de rues à ajouter, par essais (petits plans seulement)."""
    if len(zones_directes(n, rues)) <= 1:
        return 0
    possibles = [(a, b) for a in range(n) for b in range(n) if a != b]
    frontiere = [list(rues)]
    for ajout in range(1, n + 1):
        suivante = []
        for plan in frontiere:
            for r in possibles:
                nouveau = plan + [r]
                if len(zones_directes(n, nouveau)) == 1:
                    return ajout
                suivante.append(nouveau)
        frontiere = suivante[:2000]
    return None


class TestCirculationCache(unittest.TestCase):
    def test_aucun_carrefour(self):
        """Un plan vide."""
        self.assertEqual(zones(0, []), [])
        self.assertEqual(zones_sans_sortie(0, []), [])
        self.assertEqual(passages_a_ouvrir(0, []), 0)

    def test_un_carrefour(self):
        """Un seul carrefour, avec une rue qui boucle sur lui-même."""
        self.assertEqual(zones(1, [(0, 0)]), [[0]])
        self.assertEqual(passages_a_ouvrir(1, [(0, 0)]), 0)

    def test_rues_en_double(self):
        """Des rues en double ne changent rien."""
        rues = [(0, 1), (0, 1), (1, 2), (1, 2)]
        self.assertEqual(zones(3, rues), [[0], [1], [2]])
        self.assertEqual(zones_sans_sortie(3, rues), [[2]])
        self.assertEqual(passages_a_ouvrir(3, rues), 1)

    def test_etoile(self):
        """Un dépôt central que trois zones alimentent : trois sources, un puits."""
        rues = [(1, 0), (2, 0), (3, 0), (3, 4), (4, 3)]
        self.assertEqual(zones_sans_sortie(5, rues), [[0]])
        self.assertEqual(passages_a_ouvrir(5, rues), 3)

    def test_liste_non_modifiee(self):
        """La liste reçue reste intacte."""
        rues = [(2, 1), (1, 0)]
        zones(3, rues)
        zones_sans_sortie(3, rues)
        passages_a_ouvrir(3, rues)
        self.assertEqual(rues, [(2, 1), (1, 0)])

    def test_cas_aleatoires(self):
        """Six cents petits plans comparés aux accessibilités calculées une à une."""
        rng = random.Random(1544)
        for _ in range(600):
            n = rng.randint(1, 8)
            rues = [(rng.randrange(n), rng.randrange(n)) for _ in range(rng.randint(0, 12))]
            attendu = zones_directes(n, rues)
            self.assertEqual(zones(n, rues), attendu, (n, rues))
            sans_sortie = [z for z in attendu if not any(a in z and b not in z for a, b in rues)]
            self.assertEqual(zones_sans_sortie(n, rues), sans_sortie, (n, rues))

    def test_passages_par_essais(self):
        """Des plans de quatre carrefours, comparés au plus petit nombre d'ajouts trouvé par essais."""
        rng = random.Random(15440)
        for _ in range(12):
            rues = [(rng.randrange(4), rng.randrange(4)) for _ in range(rng.randint(0, 4))]
            self.assertEqual(passages_a_ouvrir(4, rues), passages_essais(4, rues), rues)

    def test_long_couloir_sans_retour(self):
        """Dix mille carrefours en file, sans retour : dix mille zones."""
        n = 10_000
        rues = [(i + 1, i) for i in range(n - 1)]
        self.assertEqual(len(zones(n, rues)), n)
        self.assertEqual(zones_sans_sortie(n, rues), [[0]])
        self.assertEqual(passages_a_ouvrir(n, rues), 1)

    def test_grand_plan(self):
        """Dix mille carrefours en cinquante quartiers en boucle, reliés en chaîne."""
        rues = []
        for q in range(50):
            base = q * 200
            rues += [(base + i, base + (i + 1) % 200) for i in range(200)]
            if q:
                rues.append((base - 200 + 7, base + 3))
        random.Random(15441).shuffle(rues)
        self.assertEqual(len(zones(10_000, rues)), 50)
        self.assertEqual(zones_sans_sortie(10_000, rues), [list(range(9_800, 10_000))])
        self.assertEqual(passages_a_ouvrir(10_000, rues), 1)
