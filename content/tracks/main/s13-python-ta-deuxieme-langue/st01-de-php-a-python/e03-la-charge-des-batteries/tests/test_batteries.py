import unittest

from batteries import rapport_batteries


class TestRapportBatteries(unittest.TestCase):
    def test_exemple(self):
        """Moyenne, robots faibles et pleins sur trois relevés."""
        rapport = rapport_batteries([
            {"robot": "R-12", "charge": 14.0},
            {"robot": "R-07", "charge": 100.0},
            {"robot": "R-03", "charge": 61.0},
        ])
        self.assertEqual(rapport, {"moyenne": 58.3, "faibles": ["R-12"], "pleins": 1})

    def test_aucun_releve(self):
        """Aucun relevé : moyenne absente, listes vides."""
        self.assertEqual(rapport_batteries([]), {"moyenne": None, "faibles": [], "pleins": 0})

    def test_charge_impossible(self):
        """Une charge hors de 0 à 100 lève ValueError en nommant le robot."""
        with self.assertRaises(ValueError) as erreur:
            rapport_batteries([{"robot": "R-07", "charge": 50.0}, {"robot": "R-12", "charge": 104.0}])
        self.assertEqual(str(erreur.exception), "charge hors limites : R-12")
