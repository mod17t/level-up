import unittest

from codes import moins_de_segments


class TestCodes(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(moins_de_segments("FR75EXP", ["FR", "75", "EXP", "FR7", "5E", "XP"]), 3)

    def test_impossible(self):
        """Aucun découpage."""
        self.assertEqual(moins_de_segments("FR75", ["FR", "7"]), -1)

    def test_code_vide(self):
        """Un code vide se découpe en zéro segment."""
        self.assertEqual(moins_de_segments("", ["A"]), 0)


if __name__ == "__main__":
    unittest.main()
