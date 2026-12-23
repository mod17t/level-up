import random
import unittest
from math import gcd

from rsa import casser, chiffrer, cle_rsa, dechiffrer

class TestRsaCache(unittest.TestCase):
    def test_aller_retour_aleatoire(self):
        """Des clés et des messages tirés au hasard."""
        rng = random.Random(1144)
        for p, q in [(999_983, 999_979), (104_729, 7_919), (65_537, 999_961), (15_485_863, 1_000_003)]:
            phi = (p - 1) * (q - 1)
            for e in (3, 5, 17, 65_537, 7):
                if gcd(e, phi) != 1:
                    with self.assertRaises(ValueError):
                        cle_rsa(p, q, e)
                    continue
                n, d = cle_rsa(p, q, e)
                self.assertEqual(n, p * q)
                self.assertTrue(0 <= d < phi)
                self.assertEqual(e * d % phi, 1)
                for _ in range(20):
                    m = rng.randrange(n)
                    self.assertEqual(dechiffrer(chiffrer(m, e, n), d, n), m)

    def test_exposant_partageant_un_facteur(self):
        """e = 3 avec p − 1 multiple de 3."""
        with self.assertRaises(ValueError):
            cle_rsa(7, 11, 3)

    def test_casser_des_cles_de_douze_chiffres(self):
        """Des modules proches de 10¹², dont deux facteurs proches l'un de l'autre."""
        for p, q, e in [(999_983, 999_979, 65_537), (999_961, 2, 65_537), (7_919, 104_729, 17), (3, 999_983, 65_537)]:
            n, d = cle_rsa(p, q, e)
            self.assertEqual(casser(n, e), d, (p, q))


if __name__ == "__main__":
    unittest.main()
