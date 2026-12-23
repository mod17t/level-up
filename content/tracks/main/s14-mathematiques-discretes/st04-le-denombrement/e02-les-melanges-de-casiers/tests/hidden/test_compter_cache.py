import itertools
import unittest
from math import factorial

from compter import combinaisons_avec_repetition, derangements, surjections


class TestCompterCache(unittest.TestCase):
    def test_conventions(self):
        """Les cas vides."""
        self.assertEqual(combinaisons_avec_repetition(0, 0), 1)
        self.assertEqual(combinaisons_avec_repetition(0, 3), 0)
        self.assertEqual(combinaisons_avec_repetition(4, 0), 1)
        self.assertEqual(derangements(0), 1)
        self.assertEqual(derangements(1), 0)
        self.assertEqual(surjections(0, 0), 1)
        self.assertEqual(surjections(3, 0), 0)

    def test_enumeration_des_petits_cas(self):
        """Comparaison avec l'énumération de toutes les possibilités."""
        for n in range(0, 6):
            for k in range(0, 6):
                attendu = sum(1 for _ in itertools.combinations_with_replacement(range(n), k))
                self.assertEqual(combinaisons_avec_repetition(n, k), attendu, (n, k))
                attendu = sum(1 for f in itertools.product(range(n), repeat=k) if set(f) == set(range(n)))
                self.assertEqual(surjections(k, n), attendu, (k, n))
        for n in range(0, 8):
            attendu = sum(1 for p in itertools.permutations(range(n)) if all(p[i] != i for i in range(n)))
            self.assertEqual(derangements(n), attendu, n)

    def test_grandes_valeurs(self):
        """Quelques centaines de colis, résultats exacts."""
        d = [1, 0]
        for n in range(2, 301):
            d.append((n - 1) * (d[-1] + d[-2]))
        self.assertEqual(derangements(300), d[300])
        self.assertEqual(surjections(200, 200), factorial(200))
        self.assertEqual(surjections(150, 2), 2 ** 150 - 2)
        self.assertEqual(combinaisons_avec_repetition(300, 200), factorial(499) // (factorial(200) * factorial(299)))


if __name__ == "__main__":
    unittest.main()
