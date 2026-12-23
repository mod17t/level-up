import unittest

from stockage import cablage, regrouper


def verifier(test, bornes, k, resultat, ecart_attendu):
    ecart, zones = resultat
    test.assertEqual(ecart, ecart_attendu)
    test.assertEqual(len(zones), k)
    test.assertEqual(sorted(i for z in zones for i in z), list(range(len(bornes))))
    test.assertEqual(zones, sorted(sorted(z) for z in zones))
    zone_de = {i: n for n, z in enumerate(zones) for i in z}
    plus_proche = min(
        abs(bornes[i][0] - bornes[j][0]) + abs(bornes[i][1] - bornes[j][1])
        for i in range(len(bornes)) for j in range(i + 1, len(bornes)) if zone_de[i] != zone_de[j]
    )
    test.assertEqual(plus_proche, ecart)


class TestStockage(unittest.TestCase):
    def test_cablage(self):
        """Quatre bornes en carré et une au loin."""
        self.assertEqual(cablage([(0, 0), (0, 1), (1, 0), (1, 1), (10, 10)]), 21)

    def test_cablage_petit(self):
        """Zéro ou une borne : aucun câble."""
        self.assertEqual(cablage([]), 0)
        self.assertEqual(cablage([(3, 4)]), 0)

    def test_deux_zones(self):
        """Deux amas de bornes bien séparés."""
        bornes = [(0, 0), (1, 0), (20, 20), (0, 1), (21, 20)]
        resultat = regrouper(bornes, 2)
        self.assertEqual(resultat, (39, [[0, 1, 3], [2, 4]]))

    def test_trois_zones(self):
        """Trois zones sur une ligne de bornes."""
        bornes = [(0, 0), (2, 0), (3, 0), (9, 0), (10, 0), (15, 0)]
        verifier(self, bornes, 3, regrouper(bornes, 3), 5)
