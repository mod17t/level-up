import unittest

from circulation import passages_a_ouvrir, zones, zones_sans_sortie


class TestCirculation(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        rues = [(0, 1), (1, 0), (1, 2), (3, 2)]
        self.assertEqual(zones(4, rues), [[0, 1], [2], [3]])
        self.assertEqual(zones_sans_sortie(4, rues), [[2]])
        self.assertEqual(passages_a_ouvrir(4, rues), 2)

    def test_boucle(self):
        """Une boucle fait une seule zone : aucun passage à ouvrir."""
        rues = [(0, 1), (1, 2), (2, 0)]
        self.assertEqual(zones(3, rues), [[0, 1, 2]])
        self.assertEqual(zones_sans_sortie(3, rues), [[0, 1, 2]])
        self.assertEqual(passages_a_ouvrir(3, rues), 0)

    def test_carrefours_isoles(self):
        """Trois carrefours sans aucune rue."""
        self.assertEqual(zones(3, []), [[0], [1], [2]])
        self.assertEqual(passages_a_ouvrir(3, []), 3)

    def test_long_couloir(self):
        """Vingt mille carrefours en file, le dernier revient au premier."""
        n = 20_000
        rues = [(i, i + 1) for i in range(n - 1)] + [(n - 1, 0)]
        self.assertEqual(len(zones(n, rues)), 1)
        self.assertEqual(passages_a_ouvrir(n, rues[:-1]), 1)
