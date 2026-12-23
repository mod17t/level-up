import unittest

from chantier import planning


class TestChantier(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(
            planning({"vidange": 30, "pneus": 20, "freins": 45, "essai": 15}, [("vidange", "essai"), ("pneus", "freins"), ("freins", "essai")]),
            (80, ["essai", "freins", "pneus"]),
        )


if __name__ == "__main__":
    unittest.main()
