import unittest

from tournees import forme_canonique, regrouper


class TestTournees(unittest.TestCase):
    def test_rotation_et_sens(self):
        """Autre départ ou autre sens : la même tournée."""
        self.assertEqual(forme_canonique((3, 1, 2)), forme_canonique((1, 2, 3)))
        self.assertEqual(forme_canonique((2, 1, 3)), forme_canonique((1, 2, 3)))

    def test_tournees_differentes(self):
        """Mêmes arrêts, autre ordre : pas la même tournée."""
        self.assertNotEqual(forme_canonique((1, 2, 3, 4)), forme_canonique((1, 3, 2, 4)))

    def test_regroupement_du_ticket(self):
        """Les groupes, rangés par premier indice."""
        self.assertEqual(regrouper([(1, 2, 3), (4, 5), (3, 2, 1), (5, 4), (1, 3, 2, 4)]), [[0, 2], [1, 3], [4]])


if __name__ == "__main__":
    unittest.main()
