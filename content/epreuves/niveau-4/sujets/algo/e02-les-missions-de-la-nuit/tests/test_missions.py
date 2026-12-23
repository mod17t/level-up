import unittest

from missions import meilleure_prime


class TestMissions(unittest.TestCase):
    def test_exemples(self):
        """Les exemples de l'énoncé."""
        self.assertEqual(meilleure_prime([(0, 60, 50), (30, 90, 80), (60, 120, 40)]), 90)
        self.assertEqual(meilleure_prime([]), 0)


if __name__ == "__main__":
    unittest.main()
