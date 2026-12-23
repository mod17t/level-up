import random
import unittest

from chargement import chargement, chargement_exact

SOUTE = [("A", 6, 30), ("B", 5, 24), ("C", 5, 24)]


class TestChargement(unittest.TestCase):
    def verifier(self, colis, capacite, resultat, valeur, exact=False):
        self.assertIsNotNone(resultat)
        total, noms = resultat
        self.assertEqual(total, valeur)
        fiche = {nom: (poids, val) for nom, poids, val in colis}
        self.assertEqual(noms, [nom for nom, _, _ in colis if nom in noms], "noms uniques, dans l'ordre de la liste")
        poids = sum(fiche[nom][0] for nom in noms)
        if exact:
            self.assertEqual(poids, capacite)
        else:
            self.assertLessEqual(poids, capacite)
        self.assertEqual(sum(fiche[nom][1] for nom in noms), valeur)

    def test_soute_de_dix_kilos(self):
        """B et C, pour 48."""
        self.assertEqual(chargement(SOUTE, 10), (48, ["B", "C"]))

    def test_remplir_exactement(self):
        """7 kg exactement : A seul ne remplit pas, B et C non plus."""
        colis = [("A", 6, 30), ("B", 3, 5), ("C", 4, 6)]
        self.assertEqual(chargement(colis, 7), (30, ["A"]))
        self.assertEqual(chargement_exact(colis, 7), (11, ["B", "C"]))
        self.assertIsNone(chargement_exact(SOUTE, 7))

    def test_soute_vide(self):
        """Une capacité nulle se remplit exactement sans aucun colis."""
        self.assertEqual(chargement_exact(SOUTE, 0), (0, []))

    def test_grand_entrepot(self):
        """60 colis et une soute de 500 kg."""
        tirage = random.Random(33)
        colis = [(f"G{i:02d}", tirage.randint(5, 60), tirage.randint(1, 100)) for i in range(60)]
        self.verifier(colis, 500, chargement(colis, 500), 1615)
        self.verifier(colis, 499, chargement_exact(colis, 499), 1608, exact=True)
