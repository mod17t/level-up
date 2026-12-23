import unittest

from itineraires import itineraire, troncons_critiques

TRONCONS = [
    ("depot", "gare", 900),
    ("depot", "parc", 100),
    ("parc", "ecole", 150),
    ("ecole", "gare", 100),
    ("gare", "port", 400),
]


class TestItineraires(unittest.TestCase):
    def test_itineraire(self):
        """Par le parc et l'école : 350 m."""
        self.assertEqual(itineraire(TRONCONS, "depot", "gare"), (350, ["depot", "parc", "ecole", "gare"]))

    def test_ferme(self):
        """L'école fermée côté parc : la ligne droite."""
        self.assertEqual(itineraire(TRONCONS, "depot", "gare", fermes=[("ecole", "parc")]), (900, ["depot", "gare"]))

    def test_impossible(self):
        """Le seul accès au port fermé : None."""
        self.assertIsNone(itineraire(TRONCONS, "depot", "port", fermes=[("gare", "port")]))

    def test_critiques(self):
        """Fermer n'importe quel tronçon du détour l'allonge ; le port n'a qu'un accès."""
        self.assertEqual(
            troncons_critiques(TRONCONS, "depot", "port"),
            [("depot", "parc"), ("ecole", "gare"), ("ecole", "parc"), ("gare", "port")],
        )

    def test_longueur_impossible(self):
        """Un tronçon de longueur nulle est refusé."""
        with self.assertRaises(ValueError):
            itineraire([("a", "b", 0)], "a", "b")
