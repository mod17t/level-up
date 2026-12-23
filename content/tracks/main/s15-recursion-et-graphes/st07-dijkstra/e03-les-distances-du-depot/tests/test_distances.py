import unittest

from distances import dans_un_rayon, itineraire, plus_proche

RESEAU = {
    "depot": [("gare", 900), ("parc", 100)],
    "parc": [("depot", 100), ("ecole", 150)],
    "ecole": [("parc", 150), ("gare", 100)],
    "gare": [("depot", 900), ("ecole", 100), ("port", 400)],
    "port": [("gare", 400)],
    "ile": [],
}


class TestDistances(unittest.TestCase):
    def test_itineraire(self):
        """Trois petits trottoirs battent la ligne droite."""
        self.assertEqual(itineraire(RESEAU, "depot", "gare"), (350, ["depot", "parc", "ecole", "gare"]))

    def test_itineraire_impossible(self):
        """L'île n'est reliée à rien."""
        self.assertIsNone(itineraire(RESEAU, "depot", "ile"))

    def test_plus_proche(self):
        """Entre la gare et le port, la gare."""
        self.assertEqual(plus_proche(RESEAU, "depot", ["port", "gare"]), ("gare", 350))

    def test_rayon(self):
        """À 250 m ou moins du dépôt."""
        self.assertEqual(dans_un_rayon(RESEAU, "depot", 250), ["depot", "ecole", "parc"])
