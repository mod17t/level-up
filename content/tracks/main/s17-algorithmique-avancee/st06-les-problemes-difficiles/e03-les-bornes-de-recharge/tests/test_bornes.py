import unittest

from bornes import bornes_approchees, bornes_exactes


def couvre(placement, rues):
    p = set(placement)
    return all(u in p or v in p for u, v in rues)


CARRE = [(0, 1), (1, 2), (2, 3), (3, 0)]
ETOILE = [(0, k) for k in range(1, 8)]


class TestBornes(unittest.TestCase):
    def test_carre_exact(self):
        """Le carré : deux bornes en diagonale."""
        self.assertIn(bornes_exactes(4, CARRE), ([0, 2], [1, 3]))

    def test_etoile_exacte(self):
        """L'étoile : une borne au centre suffit."""
        self.assertEqual(bornes_exactes(8, ETOILE), [0])

    def test_sans_rue(self):
        """Pas de rue, pas de borne."""
        self.assertEqual(bornes_exactes(5, []), [])
        self.assertEqual(bornes_approchees(5, []), [])

    def test_approche_valable(self):
        """Le placement approché couvre chaque rue, au plus deux fois le minimum."""
        for n, rues, minimum in ((4, CARRE, 2), (8, ETOILE, 1)):
            p = bornes_approchees(n, rues)
            self.assertTrue(couvre(p, rues))
            self.assertEqual(p, sorted(p))
            self.assertLessEqual(len(p), 2 * minimum)


if __name__ == "__main__":
    unittest.main()
