import unittest

from recharges import decomposer, montants_impossibles


class TestRecharges(unittest.TestCase):
    def test_decomposition_valable(self):
        """Quatorze minutes : 3a + 5b == 14."""
        a, b = decomposer(14)
        self.assertEqual(3 * a + 5 * b, 14)
        self.assertGreaterEqual(min(a, b), 0)

    def test_duree_impossible(self):
        """Sept minutes ne se composent pas."""
        self.assertIsNone(decomposer(7))

    def test_impossibles_du_ticket(self):
        """Avec des blocs de 3 et 5 minutes."""
        self.assertEqual(montants_impossibles(3, 5), [1, 2, 4, 7])

    def test_infinite(self):
        """Des blocs de 4 et 6 : une infinité de durées impossibles."""
        with self.assertRaises(ValueError):
            montants_impossibles(4, 6)


if __name__ == "__main__":
    unittest.main()
