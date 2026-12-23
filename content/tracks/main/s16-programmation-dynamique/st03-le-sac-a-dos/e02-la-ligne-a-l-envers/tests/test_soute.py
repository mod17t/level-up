import unittest

from soute import meilleure_valeur


class TestSoute(unittest.TestCase):
    def test_exemple(self):
        """La soute de 10 kg : B et C valent mieux que A."""
        self.assertEqual(meilleure_valeur([(6, 30), (5, 24), (5, 24)], 10), 48)

    def test_un_colis_une_fois(self):
        """Un colis de 3 kg dans une soute de 9 kg : il ne compte qu'une fois."""
        self.assertEqual(meilleure_valeur([(3, 10)], 9), 10)
        self.assertEqual(meilleure_valeur([(2, 5), (3, 7)], 10), 12)

    def test_rien_ne_tient(self):
        """Aucun colis ne tient, ou aucun colis : 0."""
        self.assertEqual(meilleure_valeur([(11, 99)], 10), 0)
        self.assertEqual(meilleure_valeur([], 10), 0)

    def test_plus_grand(self):
        """Dix colis, soute de 50 kg."""
        colis = [(12, 4), (2, 2), (1, 1), (4, 10), (1, 2), (23, 30), (17, 21), (9, 12), (31, 40), (5, 6)]
        self.assertEqual(meilleure_valeur(colis, 50), 70)
