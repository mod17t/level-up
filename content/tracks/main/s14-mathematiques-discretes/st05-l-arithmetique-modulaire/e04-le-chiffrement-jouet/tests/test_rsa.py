import unittest

from rsa import casser, chiffrer, cle_rsa, dechiffrer


class TestRsa(unittest.TestCase):
    def test_cle_du_ticket(self):
        """p = 61, q = 53, e = 17."""
        self.assertEqual(cle_rsa(61, 53, 17), (3233, 2753))

    def test_aller_retour(self):
        """Chiffrer puis déchiffrer redonne le message."""
        self.assertEqual(chiffrer(65, 17, 3233), 2790)
        self.assertEqual(dechiffrer(2790, 2753, 3233), 65)

    def test_casser_le_ticket(self):
        """Retrouver d à partir de la clé publique."""
        self.assertEqual(casser(3233, 17), 2753)

    def test_exposant_non_inversible(self):
        """6 et 3120 ont 6 pour PGCD."""
        with self.assertRaises(ValueError):
            cle_rsa(61, 53, 6)


if __name__ == "__main__":
    unittest.main()
