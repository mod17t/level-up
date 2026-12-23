import unittest

from secteurs import secteurs, sont_relies, trottoirs_a_construire

RESEAU = {
    "parc": ["gare"],
    "gare": ["depot", "parc"],
    "depot": ["gare"],
    "phare": ["ile"],
    "ile": ["phare"],
    "quai": [],
}


class TestSecteurs(unittest.TestCase):
    def test_secteurs(self):
        """Trois secteurs, rangés par leur premier carrefour."""
        self.assertEqual(secteurs(RESEAU), [["depot", "gare", "parc"], ["ile", "phare"], ["quai"]])

    def test_relies(self):
        """Le parc et le dépôt sont reliés ; le parc et l'île, non."""
        self.assertTrue(sont_relies(RESEAU, "parc", "depot"))
        self.assertFalse(sont_relies(RESEAU, "parc", "ile"))

    def test_trottoirs(self):
        """Deux trottoirs relient trois secteurs."""
        self.assertEqual(trottoirs_a_construire(RESEAU), 2)
