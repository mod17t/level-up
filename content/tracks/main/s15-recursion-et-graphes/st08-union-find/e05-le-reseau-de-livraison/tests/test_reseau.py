import unittest

from reseau import Reseau

TRONCONS = [
    ("depot", "parc", 100),
    ("parc", "ecole", 150),
    ("ecole", "gare", 100),
    ("depot", "gare", 900),
    ("gare", "port", 400),
    ("parc", "marche", 200),
    ("marche", "port", 300),
    ("ile", "phare", 50),
]


class TestReseau(unittest.TestCase):
    def test_secteurs(self):
        """L'île et le phare forment un secteur à part."""
        self.assertEqual(Reseau(TRONCONS).secteurs(), [["depot", "ecole", "gare", "marche", "parc", "port"], ["ile", "phare"]])

    def test_trajet(self):
        """Par le parc et l'école : 350 m."""
        self.assertEqual(Reseau(TRONCONS).trajet("depot", "gare"), (350, ["depot", "parc", "ecole", "gare"]))

    def test_fermer_et_rouvrir(self):
        """Le tronçon parc-école fermé, la ligne droite ; rouvert, le détour."""
        reseau = Reseau(TRONCONS)
        reseau.fermer("ecole", "parc")
        self.assertEqual(reseau.trajet("depot", "gare"), (900, ["depot", "gare"]))
        reseau.rouvrir("parc", "ecole")
        self.assertEqual(reseau.trajet("depot", "gare"), (350, ["depot", "parc", "ecole", "gare"]))

    def test_tournee(self):
        """Le dépôt, l'école, le port, et retour : 1350 m."""
        self.assertEqual(Reseau(TRONCONS).tournee("depot", ["port", "ecole"]), (1350, ["ecole", "port"]))

    def test_liaisons(self):
        """Une liaison suffit à rattacher l'île ; à coût égal, la première de la liste."""
        candidates = [("phare", "port", 700), ("ile", "depot", 300), ("ile", "gare", 300)]
        self.assertEqual(Reseau(TRONCONS).liaisons_a_construire(candidates), (300, [("ile", "depot", 300)]))

    def test_longueur_impossible(self):
        """Un tronçon de longueur nulle est refusé."""
        with self.assertRaises(ValueError):
            Reseau([("a", "b", 0)])
