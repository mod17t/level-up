import unittest

from soute import chargements_exacts, meilleur_chargement

COLIS = [("A", 2), ("B", 3), ("C", 5), ("D", 7)]


class TestSoute(unittest.TestCase):
    def test_exacts(self):
        """Les deux façons de faire 10 kg, dans l'ordre du backtracking."""
        self.assertEqual(chargements_exacts(COLIS, 10), [["A", "B", "C"], ["B", "D"]])

    def test_aucun_exact(self):
        """1 kg : impossible."""
        self.assertEqual(chargements_exacts(COLIS, 1), [])

    def test_colis_trop_lourd_au_milieu(self):
        """Un colis trop lourd n'empêche pas d'essayer les suivants."""
        self.assertEqual(chargements_exacts([("A", 9), ("B", 1), ("C", 2)], 3), [["B", "C"]])

    def test_meilleur(self):
        """11 kg de soute : 10 kg au mieux, avec le moins de colis."""
        self.assertEqual(meilleur_chargement(COLIS, 11), ["B", "D"])

    def test_meilleur_rien_ne_tient(self):
        """Aucun colis ne tient : une liste vide."""
        self.assertEqual(meilleur_chargement(COLIS, 1), [])
