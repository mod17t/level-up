import unittest

from caisses import plus_grand_rectangle, portee


class TestCaisses(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(portee([2, 1, 5, 6, 2, 3]), [1, 1, 3, 4, 1, 2])
        self.assertEqual(plus_grand_rectangle([2, 1, 5, 6, 2, 3]), 10)

    def test_egalites(self):
        """Une colonne de même hauteur n'arrête pas le regard."""
        self.assertEqual(portee([3, 3, 3]), [1, 2, 3])
        self.assertEqual(plus_grand_rectangle([3, 3, 3]), 9)

    def test_aucune_colonne(self):
        """Un mur vide."""
        self.assertEqual(portee([]), [])
        self.assertEqual(plus_grand_rectangle([]), 0)

    def test_long_mur_croissant(self):
        """Trente mille colonnes de plus en plus hautes."""
        hauteurs = list(range(1, 30_001))
        self.assertEqual(portee(hauteurs)[-1], 30_000)
        self.assertEqual(plus_grand_rectangle(hauteurs), 225_015_000)
