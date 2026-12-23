import unittest
from math import gcd

from recharges import decomposer, montants_impossibles


def impossibles_naifs(a, b, limite):
    possible = [False] * (limite + 1)
    possible[0] = True
    for n in range(1, limite + 1):
        possible[n] = (n >= a and possible[n - a]) or (n >= b and possible[n - b])
    return [n for n in range(1, limite + 1) if not possible[n]]


class TestRechargesCachees(unittest.TestCase):
    def test_toutes_les_petites_durees(self):
        """De 0 à 2 000 minutes, chaque réponse est juste."""
        for n in range(0, 2001):
            r = decomposer(n)
            if n in (1, 2, 4, 7):
                self.assertIsNone(r, n)
            else:
                self.assertIsNotNone(r, n)
                a, b = r
                self.assertTrue(a >= 0 and b >= 0 and 3 * a + 5 * b == n, (n, r))

    def test_tres_longues_durees(self):
        """Jusqu'à 10¹⁵ minutes, sans récursion."""
        for n in (10**15, 10**15 + 1, 10**15 + 2, 123_456_789_012_347):
            a, b = decomposer(n)
            self.assertTrue(a >= 0 and b >= 0 and 3 * a + 5 * b == n, n)

    def test_un_bloc_d_une_minute(self):
        """Avec un bloc d'une minute, tout est possible."""
        self.assertEqual(montants_impossibles(1, 9), [])
        self.assertEqual(montants_impossibles(7, 1), [])

    def test_comparaison_aux_petits_blocs(self):
        """Toutes les paires de blocs jusqu'à 12 minutes."""
        for a in range(1, 13):
            for b in range(1, 13):
                if gcd(a, b) > 1:
                    with self.assertRaises(ValueError, msg=(a, b)):
                        montants_impossibles(a, b)
                else:
                    self.assertEqual(montants_impossibles(a, b), impossibles_naifs(a, b, a * b + 1), (a, b))

    def test_grands_blocs(self):
        """Blocs de 499 et 503 : la plus grande durée impossible est 499 × 503 − 499 − 503."""
        resultat = montants_impossibles(499, 503)
        self.assertEqual(len(resultat), 498 * 502 // 2)
        self.assertEqual(resultat[-1], 499 * 503 - 499 - 503)
        self.assertEqual(resultat[:3], [1, 2, 3])


if __name__ == "__main__":
    unittest.main()
