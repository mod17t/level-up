import unittest

from compter import combinaisons_avec_repetition, derangements, surjections


class TestCompter(unittest.TestCase):
    def test_choix_avec_repetition(self):
        """Deux objets parmi trois types : aa, ab, ac, bb, bc, cc."""
        self.assertEqual(combinaisons_avec_repetition(3, 2), 6)

    def test_derangements_de_quatre(self):
        """Quatre colis, aucun dans son casier."""
        self.assertEqual(derangements(4), 9)

    def test_surjections(self):
        """Trois colis dans deux casiers, aucun vide ; deux colis pour trois casiers, impossible."""
        self.assertEqual(surjections(3, 2), 6)
        self.assertEqual(surjections(2, 3), 0)


if __name__ == "__main__":
    unittest.main()
