import random
import unittest

from soute import chargement_double, reassort

SOUTE = [("A", 6, 2, 30), ("B", 5, 4, 24), ("C", 5, 4, 24), ("D", 2, 6, 10)]
MODELES = [("petit", 3, 4), ("moyen", 5, 7), ("grand", 8, 12)]


class TestSoute(unittest.TestCase):
    def test_deux_contraintes(self):
        """10 kg et 8 litres : B et C ; avec 6 litres seulement : A."""
        self.assertEqual(chargement_double(SOUTE, 10, 8), (48, ["B", "C"]))
        self.assertEqual(chargement_double(SOUTE, 10, 6), (30, ["A"]))

    def test_reassort(self):
        """Des exemplaires illimités de chaque modèle."""
        self.assertEqual(reassort(MODELES, 10), (14, {"moyen": 2}))
        self.assertEqual(reassort(MODELES, 16), (24, {"grand": 2}))

    def test_rien_ne_tient(self):
        """Une capacité trop petite : rien."""
        self.assertEqual(chargement_double(SOUTE, 1, 1), (0, []))
        self.assertEqual(reassort(MODELES, 2), (0, {}))

    def test_grande_soute(self):
        """40 colis, 60 kg et 60 litres."""
        tirage = random.Random(7)
        colis = [(f"G{i:02d}", tirage.randint(1, 15), tirage.randint(1, 15), tirage.randint(1, 50)) for i in range(40)]
        valeur, noms = chargement_double(colis, 60, 60)
        self.assertEqual(valeur, 398)
        fiche = {c[0]: c for c in colis}
        self.assertLessEqual(sum(fiche[n][1] for n in noms), 60)
        self.assertLessEqual(sum(fiche[n][2] for n in noms), 60)
        self.assertEqual(sum(fiche[n][3] for n in noms), 398)
