import unittest
from fractions import Fraction

from collisions import attente_complete, collisions_moyennes, premier_risque, probabilite_collision


class TestCollisions(unittest.TestCase):
    def test_collisions_moyennes(self):
        """45 paires, chacune avec une chance sur 100."""
        self.assertEqual(collisions_moyennes(10, 100), Fraction(9, 20))

    def test_deux_colis(self):
        """Deux colis, six identifiants."""
        self.assertEqual(probabilite_collision(2, 6), Fraction(1, 6))

    def test_anniversaires(self):
        """23 personnes pour 365 jours."""
        self.assertEqual(premier_risque(365, 0.5), 23)

    def test_attente(self):
        """Trois identifiants : 1 + 3/2 + 3."""
        self.assertEqual(attente_complete(3), Fraction(11, 2))


if __name__ == "__main__":
    unittest.main()
