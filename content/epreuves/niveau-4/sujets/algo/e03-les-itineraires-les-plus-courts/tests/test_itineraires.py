import unittest

from itineraires import itineraires


class TestItineraires(unittest.TestCase):
    def test_exemples(self):
        """Les exemples de l'énoncé."""
        self.assertEqual(itineraires(4, [(0, 1, 5), (0, 2, 3), (2, 1, 2), (1, 3, 4)], 0, 3), (9, 2))
        self.assertIsNone(itineraires(3, [(0, 1, 4)], 0, 2))


if __name__ == "__main__":
    unittest.main()
