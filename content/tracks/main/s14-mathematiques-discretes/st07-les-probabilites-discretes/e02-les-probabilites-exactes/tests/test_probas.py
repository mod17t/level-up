import unittest
from fractions import Fraction
from itertools import product

from probas import conditionnelle, esperance, independants, loi

DEUX_DES = list(product(range(1, 7), repeat=2))


def somme_7(i):
    return i[0] + i[1] == 7


def premier_6(i):
    return i[0] == 6


class TestProbas(unittest.TestCase):
    def test_conditionnelle(self):
        """Le premier dé fait 6, sachant que la somme fait 7."""
        self.assertEqual(conditionnelle(DEUX_DES, premier_6, somme_7), Fraction(1, 6))

    def test_independants(self):
        """« Premier dé à 6 » et « somme à 7 » sont indépendants."""
        self.assertTrue(independants(DEUX_DES, premier_6, somme_7))

    def test_esperance(self):
        """La somme de deux dés vaut 7 en moyenne."""
        self.assertEqual(esperance(DEUX_DES, lambda i: i[0] + i[1]), Fraction(7))

    def test_loi_du_maximum(self):
        """Le maximum vaut 6 dans 11 cas sur 36."""
        self.assertEqual(loi(DEUX_DES, lambda i: max(i))[6], Fraction(11, 36))


if __name__ == "__main__":
    unittest.main()
