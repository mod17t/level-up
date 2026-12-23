import itertools
import unittest

from quais import P, codes_valides, rangements


class TestQuaisCaches(unittest.TestCase):
    def test_codes_enumeres(self):
        """Comparaison avec l'énumération de tous les codes."""
        for A in range(1, 5):
            for m in range(0, A + 1):
                for n in range(0, 6):
                    attendu = sum(1 for code in itertools.product(range(A), repeat=n) if set(range(m)) <= set(code))
                    self.assertEqual(codes_valides(n, A, m), attendu % P, (n, A, m))

    def test_rangements_enumeres(self):
        """Comparaison avec l'énumération de toutes les répartitions."""
        for k in range(1, 5):
            for c in range(0, 5):
                for n in range(0, 10):
                    attendu = sum(1 for r in itertools.product(range(c + 1), repeat=k) if sum(r) == n)
                    self.assertEqual(rangements(n, k, c), attendu, (n, k, c))

    def test_valeurs_connues(self):
        """Des valeurs calculées à part."""
        self.assertEqual(codes_valides(10**18, 26, 0), pow(26, 10**18, P))
        self.assertEqual(rangements(100, 100, 1), 1)
        self.assertEqual(rangements(1, 100_000, 0), 0)

    def test_grandes_tailles(self):
        """n, k et c jusqu'à 10⁵ ; 10⁵ symboles ; codes de longueur proche de 10¹⁸."""
        self.assertEqual(rangements(100_000, 100_000, 100_000), 939_733_670)
        self.assertEqual(rangements(100_000, 1_000, 150), 52_092_968)
        self.assertEqual(codes_valides(10**18 - 36 + 3000, 100_000, 2500), 393_952_994)
        self.assertEqual(codes_valides(10**18, 100_000, 100_000), 0)

if __name__ == "__main__":
    unittest.main()
