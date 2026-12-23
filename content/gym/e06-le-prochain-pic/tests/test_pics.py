import unittest

from pics import jours_avant_pic


class TestPics(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(jours_avant_pic([30, 40, 35, 32, 50, 20]), [1, 3, 2, 1, 0, 0])

    def test_egalites(self):
        """Une charge égale n'est pas plus haute."""
        self.assertEqual(jours_avant_pic([5, 5, 5]), [0, 0, 0])

    def test_croissante(self):
        """Chaque minute est dépassée dès la suivante."""
        self.assertEqual(jours_avant_pic([1, 2, 3, 4]), [1, 1, 1, 0])

    def test_vide(self):
        """Aucun relevé."""
        self.assertEqual(jours_avant_pic([]), [])


if __name__ == "__main__":
    unittest.main()
