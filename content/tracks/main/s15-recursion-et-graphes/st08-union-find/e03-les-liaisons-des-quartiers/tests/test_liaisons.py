import unittest

from liaisons import arbre_couvrant


class TestLiaisons(unittest.TestCase):
    def test_exemple_du_ticket(self):
        """Quatre carrefours : trois liaisons pour un coût de 7."""
        cout, retenues = arbre_couvrant(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4), (1, 3, 5)])
        self.assertEqual(cout, 7)
        self.assertEqual(sorted(retenues), [(0, 1, 1), (1, 2, 2), (2, 3, 4)])

    def test_impossible(self):
        """Un carrefour sans aucune liaison : impossible de tout relier."""
        self.assertIsNone(arbre_couvrant(3, [(0, 1, 5)]))

    def test_un_seul_carrefour(self):
        """Un carrefour seul est déjà relié, sans rien construire."""
        self.assertEqual(arbre_couvrant(1, []), (0, []))


if __name__ == "__main__":
    unittest.main()
