import unittest

from quais import codes_valides, rangements


class TestQuais(unittest.TestCase):
    def test_codes_du_ticket(self):
        """Codes de 3 symboles contenant a et b ; codes de 4 chiffres sans contrainte."""
        self.assertEqual(codes_valides(3, 2, 2), 6)
        self.assertEqual(codes_valides(4, 10, 0), 10000)

    def test_rangements_du_ticket(self):
        """Six colis sur trois quais, avec ou sans capacité serrée."""
        self.assertEqual(rangements(6, 3, 10), 28)
        self.assertEqual(rangements(6, 3, 2), 1)
        self.assertEqual(rangements(7, 3, 2), 0)


if __name__ == "__main__":
    unittest.main()
