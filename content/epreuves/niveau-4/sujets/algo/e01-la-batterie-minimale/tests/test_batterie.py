import unittest

from batterie import capacite_minimale


class TestBatterie(unittest.TestCase):
    def test_exemples(self):
        """Les exemples de l'énoncé."""
        self.assertEqual(capacite_minimale(4, [(0, 1, 5), (1, 3, 7), (0, 2, 9), (2, 3, 2)], 0, 3), 7)
        self.assertIsNone(capacite_minimale(3, [(0, 1, 4)], 0, 2))


if __name__ == "__main__":
    unittest.main()
