import unittest

from sens_unique import pieges, trouver_boucle


class TestSensUnique(unittest.TestCase):
    def assertBoucle(self, rues, boucle):
        self.assertIsNotNone(boucle, "Le réseau a une boucle : None ne convient pas.")
        self.assertGreaterEqual(len(boucle), 2)
        self.assertEqual(boucle[0], boucle[-1], "La boucle revient à son premier carrefour.")
        self.assertEqual(len(set(boucle[:-1])), len(boucle) - 1, "Aucun carrefour répété à l'intérieur de la boucle.")
        for a, b in zip(boucle, boucle[1:]):
            self.assertIn(b, rues.get(a, []), f"Pas de trajet direct de {a} à {b}.")

    def test_boucle(self):
        """Gare → port → parc → gare."""
        rues = {"depot": ["gare"], "gare": ["port"], "port": ["parc", "quai"], "parc": ["gare"]}
        self.assertBoucle(rues, trouver_boucle(rues))

    def test_sans_boucle(self):
        """Deux chemins qui convergent ne forment pas une boucle."""
        rues = {"a": ["b", "c"], "b": ["c"], "c": []}
        self.assertIsNone(trouver_boucle(rues))

    def test_pieges(self):
        """Du port, on peut aller au quai, mais pas en revenir."""
        rues = {"depot": ["gare"], "gare": ["port", "depot"], "port": ["quai", "gare"], "quai": ["phare"]}
        self.assertEqual(pieges(rues, "depot"), ["phare", "quai"])
