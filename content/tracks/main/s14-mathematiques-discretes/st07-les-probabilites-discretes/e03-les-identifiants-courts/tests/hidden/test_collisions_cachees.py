import itertools
import unittest
from fractions import Fraction

from collisions import attente_complete, collisions_moyennes, premier_risque, probabilite_collision


class TestCollisionsCachees(unittest.TestCase):
    def test_enumeration(self):
        """Toutes les affectations de n colis parmi q identifiants, pour de petits cas."""
        for q in range(1, 5):
            for n in range(0, 6):
                affectations = list(itertools.product(range(q), repeat=n))
                paires = [sum(a[i] == a[j] for i in range(n) for j in range(i + 1, n)) for a in affectations]
                self.assertEqual(collisions_moyennes(n, q), Fraction(sum(paires), len(affectations)), (n, q))
                avec = sum(1 for a in affectations if len(set(a)) < n)
                self.assertEqual(probabilite_collision(n, q), Fraction(avec, len(affectations)), (n, q))

    def test_plus_de_colis_que_d_identifiants(self):
        """Principe des tiroirs : collision certaine."""
        self.assertEqual(probabilite_collision(8, 7), 1)
        self.assertEqual(probabilite_collision(1, 7), 0)

    def test_grands_cas_exacts(self):
        """300 colis parmi 2³² identifiants, exactement."""
        p = probabilite_collision(300, 2**32)
        num, den = 1, 1
        for i in range(300):
            num *= 2**32 - i
            den *= 2**32
        self.assertEqual(p, 1 - Fraction(num, den))
        self.assertEqual(collisions_moyennes(100_000, 2**32), Fraction(100_000 * 99_999 // 2, 2**32))

    def test_seuils(self):
        """Des seuils variés, dont 32 bits."""
        self.assertEqual(premier_risque(2**32, 0.5), 77_164)
        self.assertEqual(premier_risque(365, 0.99), 57)
        self.assertEqual(premier_risque(10, 0.0001), 2)
        self.assertEqual(premier_risque(1, 0.9), 2)
        self.assertEqual(premier_risque(2, 0.5), 2, "le seuil est atteint dès que la probabilité lui est égale")

    def test_attentes_connues(self):
        """Un, deux, six identifiants, et mille."""
        self.assertEqual(attente_complete(1), 1)
        self.assertEqual(attente_complete(2), 3)
        self.assertEqual(attente_complete(6), Fraction(147, 10))
        h = sum(Fraction(1, k) for k in range(1, 1001))
        self.assertEqual(attente_complete(1000), 1000 * h)


if __name__ == "__main__":
    unittest.main()
