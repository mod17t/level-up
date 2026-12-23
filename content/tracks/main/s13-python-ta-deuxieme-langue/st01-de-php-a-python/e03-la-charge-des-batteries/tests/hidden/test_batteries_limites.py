import unittest

from batteries import rapport_batteries


class TestRapportBatteriesLimites(unittest.TestCase):
    def test_seuil_exact(self):
        """Une charge de 20 exactement n'est pas faible."""
        rapport = rapport_batteries([{"robot": "R-44", "charge": 20.0}, {"robot": "R-45", "charge": 19.9}])
        self.assertEqual(rapport["faibles"], ["R-45"], "Le seuil des batteries faibles est strict : 20 n'est pas faible.")

    def test_doublons_et_tri(self):
        """Un robot relevé deux fois n'apparaît qu'une fois, et la liste est triée."""
        rapport = rapport_batteries([
            {"robot": "R-31", "charge": 5.0},
            {"robot": "R-08", "charge": 11.0},
            {"robot": "R-31", "charge": 3.0},
        ])
        self.assertEqual(rapport["faibles"], ["R-08", "R-31"], "Les robots faibles sont triés et sans doublon.")

    def test_bornes_acceptees(self):
        """0 et 100 sont des charges valides."""
        rapport = rapport_batteries([{"robot": "R-50", "charge": 0}, {"robot": "R-51", "charge": 100}, {"robot": "R-52", "charge": 100}])
        self.assertEqual(rapport, {"moyenne": 66.7, "faibles": ["R-50"], "pleins": 2}, "Les bornes 0 et 100 sont des charges valides.")

    def test_charge_negative(self):
        """Une charge négative est une erreur de capteur."""
        with self.assertRaises(ValueError, msg="Une charge négative doit lever ValueError."):
            rapport_batteries([{"robot": "R-60", "charge": -0.5}])

    def test_un_seul_releve(self):
        """Un seul relevé : la moyenne est sa charge."""
        self.assertEqual(rapport_batteries([{"robot": "R-70", "charge": 42.25}])["moyenne"], 42.2, "La moyenne est arrondie au dixième avec round.")
