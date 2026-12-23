import random
import unittest
from math import lcm

from bornes import restes_chinois


class TestBornesCachees(unittest.TestCase):
    def test_comparaison_exhaustive(self):
        """Des systèmes tirés au hasard, comparés à l'essai de tous les instants jusqu'au PPCM."""
        rng = random.Random(1143)
        for _ in range(400):
            congruences = [(rng.randint(-20, 20), rng.randint(1, 12)) for _ in range(rng.randint(1, 4))]
            M = lcm(*(m for _, m in congruences))
            attendu = next(((x, M) for x in range(M) if all((x - r) % m == 0 for r, m in congruences)), None)
            self.assertEqual(restes_chinois(congruences), attendu, congruences)

    def test_module_un_et_repetitions(self):
        """Un module 1 ne contraint rien ; une même congruence répétée non plus."""
        self.assertEqual(restes_chinois([(5, 1)]), (0, 1))
        self.assertEqual(restes_chinois([(3, 8), (11, 8), (3, 4)]), (3, 8))
        self.assertIsNone(restes_chinois([(3, 8), (2, 4)]))

    def test_mille_bornes(self):
        """Mille bornes aux cycles jusqu'à 10⁹, construites autour d'un instant secret."""
        rng = random.Random(11430)
        secret = rng.randint(0, 10**30)
        congruences = []
        for _ in range(1000):
            m = rng.randint(1, 10**9)
            congruences.append((secret % m + m * rng.randint(-5, 5), m))
        x, M = restes_chinois(congruences)
        self.assertEqual(M, lcm(*(m for _, m in congruences)))
        self.assertTrue(0 <= x < M)
        self.assertTrue(all((x - r) % m == 0 for r, m in congruences))
        self.assertEqual(x, secret % M)
        self.assertIsNone(restes_chinois(congruences + [(secret % 6 + 1, 6)]))


if __name__ == "__main__":
    unittest.main()
