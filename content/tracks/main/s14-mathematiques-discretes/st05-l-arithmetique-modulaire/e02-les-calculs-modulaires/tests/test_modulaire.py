import unittest

from modulaire import bezout, inverse_modulaire, puissance_modulaire


class TestModulaire(unittest.TestCase):
    def test_bezout(self):
        """240·u + 46·v == 2."""
        g, u, v = bezout(240, 46)
        self.assertEqual(g, 2)
        self.assertEqual(240 * u + 46 * v, 2)

    def test_inverses(self):
        """Un inverse qui existe, un qui n'existe pas, un nombre négatif."""
        self.assertEqual(inverse_modulaire(7, 26), 15)
        self.assertIsNone(inverse_modulaire(4, 10))
        self.assertEqual(inverse_modulaire(-3, 7), 2)

    def test_puissances(self):
        """Un exposant de 10¹⁸ ; tout est nul modulo 1."""
        self.assertEqual(puissance_modulaire(3, 10**18, 7), 4)
        self.assertEqual(puissance_modulaire(5, 0, 1), 0)


if __name__ == "__main__":
    unittest.main()
