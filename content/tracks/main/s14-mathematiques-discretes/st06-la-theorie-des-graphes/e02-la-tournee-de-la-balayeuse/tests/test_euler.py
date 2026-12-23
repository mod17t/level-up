import unittest
from collections import Counter

from euler import circuit, eulerien

CARRE = [(0, 1), (1, 2), (2, 3), (3, 0)]


def tour_valable(rues, tour, ferme):
    if tour is None or len(tour) != len(rues) + 1:
        return False
    if ferme and tour[0] != tour[-1]:
        return False
    empruntees = Counter(tuple(sorted(p)) for p in zip(tour, tour[1:]))
    return empruntees == Counter(tuple(sorted(r)) for r in rues)


class TestEuler(unittest.TestCase):
    def test_carre(self):
        """Tous les degrés pairs : un cycle."""
        self.assertEqual(eulerien(4, CARRE), "cycle")
        self.assertTrue(tour_valable(CARRE, circuit(4, CARRE), True))

    def test_carre_et_diagonale(self):
        """Deux carrefours de degré impair : un chemin."""
        rues = CARRE + [(0, 2)]
        self.assertEqual(eulerien(4, rues), "chemin")
        self.assertTrue(tour_valable(rues, circuit(4, rues), False))

    def test_deux_morceaux(self):
        """Des rues non connexes."""
        self.assertIsNone(eulerien(4, [(0, 1), (2, 3)]))
        self.assertIsNone(circuit(4, [(0, 1), (2, 3)]))


if __name__ == "__main__":
    unittest.main()
