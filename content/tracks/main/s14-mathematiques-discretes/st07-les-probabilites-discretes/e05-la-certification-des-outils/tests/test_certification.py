import unittest
from fractions import Fraction

from certification import chance_equipes_valides, inverse_certifie, verifie_equipes


class TestInverse(unittest.TestCase):
    def test_inverse_du_ticket(self):
        """7 est inversible modulo 26 : son inverse est 15."""
        self.assertEqual(inverse_certifie(7, 26), ("inverse", 15))

    def test_diviseur_du_ticket(self):
        """4 n'est pas inversible modulo 10 : 2 divise 4 et 10."""
        self.assertEqual(inverse_certifie(4, 10), ("diviseur", 2))


class TestVerificateur(unittest.TestCase):
    def test_triangle(self):
        """Un triangle d'incompatibilités : la boucle 0, 1, 2 est une preuve."""
        self.assertTrue(verifie_equipes(3, [(0, 1), (1, 2), (2, 0)], ("cycle", [0, 1, 2])))

    def test_chaine(self):
        """Une chaîne : la répartition alternée est valable, la fausse boucle ne l'est pas."""
        self.assertTrue(verifie_equipes(3, [(0, 1), (1, 2)], ("equipes", [0, 1, 0])))
        self.assertFalse(verifie_equipes(3, [(0, 1), (1, 2)], ("cycle", [0, 1, 2])))


class TestChance(unittest.TestCase):
    def test_exemples_du_ticket(self):
        """Une paire : une chance sur deux ; un triangle : aucune."""
        self.assertEqual(chance_equipes_valides(2, [(0, 1)]), Fraction(1, 2))
        self.assertEqual(chance_equipes_valides(3, [(0, 1), (1, 2), (2, 0)]), Fraction(0))


if __name__ == "__main__":
    unittest.main()
