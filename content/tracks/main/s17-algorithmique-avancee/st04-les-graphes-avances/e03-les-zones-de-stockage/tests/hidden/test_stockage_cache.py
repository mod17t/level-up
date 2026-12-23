import itertools
import random
import unittest

from stockage import cablage, regrouper


def distance(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])


def meilleur_ecart_exhaustif(bornes, k):
    n = len(bornes)
    meilleur = -1
    for etiquettes in itertools.product(range(k), repeat=n):
        if len(set(etiquettes)) != k:
            continue
        ecart = min(distance(bornes[i], bornes[j]) for i in range(n) for j in range(i + 1, n) if etiquettes[i] != etiquettes[j])
        meilleur = max(meilleur, ecart)
    return meilleur


def cablage_exhaustif(bornes):
    n = len(bornes)
    paires = [(distance(bornes[i], bornes[j]), i, j) for i in range(n) for j in range(i + 1, n)]
    meilleur = None
    for choix in itertools.combinations(paires, n - 1):
        chef = list(range(n))

        def racine(x):
            while chef[x] != x:
                x = chef[x]
            return x

        for _, i, j in choix:
            chef[racine(i)] = racine(j)
        if len({racine(i) for i in range(n)}) == 1:
            total = sum(c[0] for c in choix)
            meilleur = total if meilleur is None else min(meilleur, total)
    return meilleur


class TestStockageCache(unittest.TestCase):
    def test_k_invalide(self):
        """k doit être compris entre 2 et le nombre de bornes."""
        bornes = [(0, 0), (1, 1), (2, 2)]
        for k in (0, 1, 4):
            with self.assertRaises(ValueError):
                regrouper(bornes, k)

    def test_autant_de_zones_que_de_bornes(self):
        """Une borne par zone : l'écart est la plus petite distance."""
        bornes = [(0, 0), (5, 0), (0, 7)]
        self.assertEqual(regrouper(bornes, 3), (5, [[0], [1], [2]]))

    def test_bornes_superposees(self):
        """Deux bornes au même endroit finissent dans la même zone."""
        bornes = [(4, 4), (0, 0), (4, 4)]
        self.assertEqual(regrouper(bornes, 2), (8, [[0, 2], [1]]))
        self.assertEqual(cablage(bornes), 8)

    def test_liste_non_modifiee(self):
        """La liste reçue reste intacte."""
        bornes = [(3, 0), (0, 0), (1, 1)]
        cablage(bornes)
        regrouper(bornes, 2)
        self.assertEqual(bornes, [(3, 0), (0, 0), (1, 1)])

    def test_cas_aleatoires(self):
        """Cent cinquante petits plans comparés à une recherche exhaustive."""
        rng = random.Random(1543)
        for _ in range(150):
            n = rng.randint(2, 5)
            bornes = [(rng.randint(0, 6), rng.randint(0, 6)) for _ in range(n)]
            self.assertEqual(cablage(bornes), cablage_exhaustif(bornes), bornes)
            k = rng.randint(2, n)
            ecart, zones = regrouper(bornes, k)
            self.assertEqual(ecart, meilleur_ecart_exhaustif(bornes, k), (bornes, k))
            self.assertEqual(len(zones), k)
            self.assertEqual(sorted(i for z in zones for i in z), list(range(n)))
            zone_de = {i: z for z, zone in enumerate(zones) for i in zone}
            self.assertEqual(
                min(distance(bornes[i], bornes[j]) for i in range(n) for j in range(i + 1, n) if zone_de[i] != zone_de[j]),
                ecart,
            )

    def test_grand_centre(self):
        """Deux cents bornes en quatre amas éloignés."""
        rng = random.Random(15430)
        bornes = []
        for cx, cy in [(0, 0), (1000, 0), (0, 1000), (1000, 1000)]:
            bornes += [(cx + rng.randint(0, 30), cy + rng.randint(0, 30)) for _ in range(50)]
        ecart, zones = regrouper(bornes, 4)
        self.assertEqual([len(z) for z in zones], [50, 50, 50, 50])
        self.assertGreater(ecart, 900)
        self.assertLess(cablage(bornes), 200 * 30)
