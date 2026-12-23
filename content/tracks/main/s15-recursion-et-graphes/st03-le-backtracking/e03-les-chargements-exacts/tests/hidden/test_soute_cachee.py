import unittest

from soute import chargements_exacts, meilleur_chargement


class TestSouteCachee(unittest.TestCase):
    def test_doublons_de_poids(self):
        """Deux colis de même poids sont deux colis différents."""
        self.assertEqual(chargements_exacts([("A", 4), ("B", 4), ("C", 2)], 6), [["A", "C"], ["B", "C"]])

    def test_capacite_nulle(self):
        """Une soute de capacité nulle : un seul chargement, vide."""
        self.assertEqual(chargements_exacts([("A", 1)], 0), [[]])

    def test_demi_kilos(self):
        """Des demi-kilos."""
        colis = [("A", 1.5), ("B", 2.5), ("C", 1.0), ("D", 3.0)]
        self.assertEqual(chargements_exacts(colis, 4), [["A", "B"], ["C", "D"]])

    def test_meilleur_egalite_de_nombre(self):
        """Même poids, même nombre de colis : le premier trouvé."""
        colis = [("A", 3), ("B", 4), ("C", 1), ("D", 6)]
        self.assertEqual(meilleur_chargement(colis, 7), ["A", "B"])

    def test_meilleur_moins_de_colis(self):
        """Même poids : le moins de colis, même trouvé plus tard."""
        colis = [("A", 1), ("B", 2), ("C", 3), ("D", 6)]
        self.assertEqual(meilleur_chargement(colis, 6), ["D"])

    def test_meilleur_tout_tient(self):
        """Tout tient : tout est chargé."""
        self.assertEqual(meilleur_chargement([("A", 1), ("B", 2)], 50), ["A", "B"])

    def test_seize_colis(self):
        """Seize colis candidats."""
        colis = [(f"K{i:02d}", i % 5 + 1) for i in range(16)]
        exacts = chargements_exacts(colis, 6)
        self.assertEqual(len(exacts), 112)
        self.assertEqual(exacts[0], ["K00", "K01", "K02"])
        self.assertEqual(meilleur_chargement(colis, 20), ["K00", "K03", "K04", "K09", "K14"])
