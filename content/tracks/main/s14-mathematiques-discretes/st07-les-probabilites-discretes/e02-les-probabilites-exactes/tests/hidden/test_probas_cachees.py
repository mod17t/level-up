import unittest
from fractions import Fraction
from itertools import permutations, product

from probas import conditionnelle, esperance, independants, loi

DEUX_DES = list(product(range(1, 7), repeat=2))


class TestProbasCachees(unittest.TestCase):
    def test_condition_impossible(self):
        """Sachant un événement impossible : pas de réponse."""
        self.assertIsNone(conditionnelle(DEUX_DES, lambda i: True, lambda i: i[0] == 7))
        self.assertTrue(independants(DEUX_DES, lambda i: i[0] == 1, lambda i: i[0] == 7))

    def test_dependants(self):
        """« Somme à 12 » dépend de « premier dé à 6 »."""
        self.assertFalse(independants(DEUX_DES, lambda i: i[0] == 6, lambda i: i[0] + i[1] == 12))
        self.assertEqual(conditionnelle(DEUX_DES, lambda i: i[0] + i[1] == 12, lambda i: i[0] == 6), Fraction(1, 6))

    def test_loi_complete(self):
        """La loi de la somme de deux dés, et ses probabilités qui somment à 1."""
        attendu = {s: Fraction(6 - abs(s - 7), 36) for s in range(2, 13)}
        obtenu = loi(DEUX_DES, lambda i: i[0] + i[1])
        self.assertEqual(obtenu, attendu)
        self.assertEqual(sum(obtenu.values()), 1)

    def test_variable_fractionnaire(self):
        """Une variable qui prend des valeurs non entières."""
        self.assertEqual(esperance(DEUX_DES, lambda i: Fraction(i[0], i[1])), sum(Fraction(a, b) for a, b in DEUX_DES) / 36)

    def test_points_fixes(self):
        """Un mélange de 6 colis laisse en moyenne 1 colis à sa place."""
        melanges = list(permutations(range(6)))
        self.assertEqual(esperance(melanges, lambda p: sum(p[i] == i for i in range(6))), 1)
        self.assertEqual(loi(melanges, lambda p: sum(p[i] == i for i in range(6)))[0], Fraction(265, 720))

    def test_six_des(self):
        """46 656 issues : au moins un 6 parmi six dés, par complément."""
        six = list(product(range(1, 7), repeat=6))
        p = conditionnelle(six, lambda i: 6 in i, lambda i: True)
        self.assertEqual(p, 1 - Fraction(5, 6) ** 6)


if __name__ == "__main__":
    unittest.main()
