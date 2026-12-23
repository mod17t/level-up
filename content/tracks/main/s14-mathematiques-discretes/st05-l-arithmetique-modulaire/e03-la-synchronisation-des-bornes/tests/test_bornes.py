import unittest

from bornes import restes_chinois


class TestBornes(unittest.TestCase):
    def test_modules_premiers_entre_eux(self):
        """3, 5 et 7 : une solution unique modulo 105."""
        self.assertEqual(restes_chinois([(2, 3), (3, 5), (2, 7)]), (23, 105))

    def test_incompatibles(self):
        """1 et 4 n'ont pas la même parité."""
        self.assertIsNone(restes_chinois([(1, 6), (4, 10)]))

    def test_modules_non_premiers_entre_eux(self):
        """6 et 10 : une solution modulo 30."""
        self.assertEqual(restes_chinois([(1, 6), (7, 10)]), (7, 30))

    def test_reste_negatif_et_liste_vide(self):
        """Un reste négatif ; aucune contrainte."""
        self.assertEqual(restes_chinois([(-1, 4)]), (3, 4))
        self.assertEqual(restes_chinois([]), (0, 1))


if __name__ == "__main__":
    unittest.main()
