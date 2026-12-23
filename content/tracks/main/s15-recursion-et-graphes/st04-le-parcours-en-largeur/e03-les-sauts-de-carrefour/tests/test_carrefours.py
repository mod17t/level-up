import unittest

from carrefours import a_distance, chemin, injoignables

RESEAU = {
    "depot": ["parc", "gare"],
    "gare": ["depot", "port"],
    "parc": ["depot", "port", "ecole"],
    "port": ["gare", "parc", "quai"],
    "ecole": ["parc"],
    "quai": ["port"],
    "ile": ["phare"],
    "phare": ["ile"],
}


class TestCarrefours(unittest.TestCase):
    def test_chemin(self):
        """Du dépôt au quai, en trois étapes, par le parc."""
        self.assertEqual(chemin(RESEAU, "depot", "quai"), ["depot", "parc", "port", "quai"])

    def test_chemin_inaccessible(self):
        """L'île n'est reliée à rien : None."""
        self.assertIsNone(chemin(RESEAU, "depot", "ile"))

    def test_a_distance(self):
        """Les carrefours à deux étapes du dépôt."""
        self.assertEqual(a_distance(RESEAU, "depot", 2), ["ecole", "port"])

    def test_injoignables(self):
        """L'île et le phare."""
        self.assertEqual(injoignables(RESEAU, "depot"), ["ile", "phare"])
