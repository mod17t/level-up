import unittest

from surveillance import surveillance


class TestSurveillance(unittest.TestCase):
    def test_exemples_du_ticket(self):
        """Une avenue de trois carrefours, avec un milieu bon marché ou cher, et un carrefour seul."""
        self.assertEqual(surveillance(3, [(0, 1), (1, 2)], [1, 1, 1]), 1)
        self.assertEqual(surveillance(3, [(0, 1), (1, 2)], [1, 10, 1]), 2)
        self.assertEqual(surveillance(1, [], [5]), 5)


if __name__ == "__main__":
    unittest.main()
