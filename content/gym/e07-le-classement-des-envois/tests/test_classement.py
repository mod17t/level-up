import unittest

from classement import Classement


class TestClassement(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        c = Classement(3)
        for p in [5, 1, 9, 3, 9]:
            c.ajouter(p)
        self.assertEqual(c.top(), [9, 9, 5])

    def test_moins_de_k_envois(self):
        """Deux envois pour un classement de cinq."""
        c = Classement(5)
        c.ajouter(4)
        c.ajouter(7)
        self.assertEqual(c.top(), [7, 4])

    def test_vide(self):
        """Aucun envoi."""
        self.assertEqual(Classement(2).top(), [])


if __name__ == "__main__":
    unittest.main()
