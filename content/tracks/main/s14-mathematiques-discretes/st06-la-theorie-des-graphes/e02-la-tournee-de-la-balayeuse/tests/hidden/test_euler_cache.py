import itertools
import random
import unittest
from collections import Counter

from euler import circuit, eulerien


def tour_valable(rues, tour, ferme):
    if tour is None or len(tour) != len(rues) + 1:
        return False
    if ferme and tour[0] != tour[-1]:
        return False
    empruntees = Counter(tuple(sorted(p)) for p in zip(tour, tour[1:]))
    return empruntees == Counter(tuple(sorted(r)) for r in rues)


def existe_tour(n, rues):
    """Essai de tous les ordres des rues, pour les tout petits plans."""
    ferme = ouvert = False
    for ordre in itertools.permutations(range(len(rues))):
        for depart_inverse in (False, True):
            u, v = rues[ordre[0]]
            courant = u if depart_inverse else v
            debut = v if depart_inverse else u
            ok = True
            for i in ordre[1:]:
                a, b = rues[i]
                if a == courant:
                    courant = b
                elif b == courant:
                    courant = a
                else:
                    ok = False
                    break
            if ok:
                if courant == debut:
                    ferme = True
                else:
                    ouvert = True
        if ferme:
            return "cycle"
    return "chemin" if ouvert else None


class TestEulerCache(unittest.TestCase):
    def test_rues_jumelles(self):
        """Deux rues entre les mêmes carrefours : un aller et un retour."""
        self.assertEqual(eulerien(2, [(0, 1), (1, 0)]), "cycle")
        self.assertTrue(tour_valable([(0, 1), (1, 0)], circuit(2, [(0, 1), (1, 0)]), True))
        self.assertEqual(eulerien(2, [(0, 1)]), "chemin")
        self.assertTrue(tour_valable([(0, 1)], circuit(2, [(0, 1)]), False))

    def test_carrefours_isoles(self):
        """Des carrefours sans rue ne gênent pas."""
        rues = [(3, 5), (5, 7), (7, 3)]
        self.assertEqual(eulerien(9, rues), "cycle")
        self.assertTrue(tour_valable(rues, circuit(9, rues), True))

    def test_quatre_impairs(self):
        """Une étoile à trois branches : le centre et les trois bouts sont de degré impair."""
        self.assertIsNone(eulerien(4, [(0, 1), (0, 2), (0, 3)]))

    def test_comparaison_exhaustive(self):
        """De petits plans tirés au hasard, comparés à l'essai de tous les ordres."""
        rng = random.Random(1152)
        for _ in range(150):
            n = rng.randint(2, 5)
            rues = []
            for _ in range(rng.randint(1, 6)):
                u, v = rng.sample(range(n), 2)
                rues.append((u, v))
            attendu = existe_tour(n, rues)
            self.assertEqual(eulerien(n, rues), attendu, rues)
            tour = circuit(n, rues)
            if attendu is None:
                self.assertIsNone(tour)
            else:
                self.assertTrue(tour_valable(rues, tour, attendu == "cycle"), (rues, tour))

    def test_quarante_mille_rues(self):
        """Un grand cycle et des boucles greffées, puis une rue de plus : quarante mille rues."""
        rng = random.Random(11520)
        n = 12_000
        rues = [(i, (i + 1) % n) for i in range(n)]
        while len(rues) < 39_999:
            a, b, c = rng.sample(range(n), 3)
            rues += [(a, b), (b, c), (c, a)]
        rng.shuffle(rues)
        self.assertEqual(eulerien(n, rues), "cycle")
        self.assertTrue(tour_valable(rues, circuit(n, rues), True))
        rues.append((0, n // 2))
        self.assertEqual(eulerien(n, rues), "chemin")
        tour = circuit(n, rues)
        self.assertTrue(tour_valable(rues, tour, False))
        self.assertEqual({tour[0], tour[-1]}, {0, n // 2})


if __name__ == "__main__":
    unittest.main()
