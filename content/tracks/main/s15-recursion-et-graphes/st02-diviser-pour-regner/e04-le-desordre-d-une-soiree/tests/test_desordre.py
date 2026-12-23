import unittest

from desordre import desordre, soiree_la_plus_desordonnee


class TestDesordre(unittest.TestCase):
    def test_exemples_du_ticket(self):
        """Les exemples de l'énoncé."""
        self.assertEqual(desordre([3, 1, 2]), 2)
        self.assertEqual(desordre([2, 2, 1]), 2)

    def test_deja_triee(self):
        """Une soirée déjà dans l'ordre n'a aucun désordre."""
        self.assertEqual(desordre([1, 2, 3, 4, 5]), 0)

    def test_ordre_inverse(self):
        """Toutes les paires sont inversées : n(n-1)/2."""
        self.assertEqual(desordre([5, 4, 3, 2, 1]), 10)

    def test_listes_courtes(self):
        """Zéro ou un colis : aucune paire."""
        self.assertEqual(desordre([]), 0)
        self.assertEqual(desordre([7]), 0)

    def test_soiree_la_plus_desordonnee(self):
        """La soirée au plus grand désordre."""
        self.assertEqual(soiree_la_plus_desordonnee({"lundi": [1, 2, 3], "mardi": [2, 1]}), "mardi")


if __name__ == "__main__":
    unittest.main()
