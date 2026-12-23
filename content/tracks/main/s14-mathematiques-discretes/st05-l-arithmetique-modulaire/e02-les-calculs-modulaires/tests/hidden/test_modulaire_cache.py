import builtins
import random
import unittest
from math import gcd

import modulaire
from modulaire import bezout, inverse_modulaire, puissance_modulaire


class SansPow:
    def __enter__(self):
        self.original = builtins.pow

        def interdit(*args):
            raise AssertionError("pow est interdit dans ce ticket")

        builtins.pow = interdit
        modulaire.__dict__.pop("pow", None)
        return self

    def __exit__(self, *exc):
        builtins.pow = self.original
        return False


class TestModulaireCache(unittest.TestCase):
    def test_bezout_aleatoire(self):
        """Des couples tirés au hasard, y compris avec un zéro."""
        rng = random.Random(1142)
        cas = [(0, 5), (5, 0), (1, 1), (17, 17)] + [(rng.randint(0, 10**12), rng.randint(1, 10**12)) for _ in range(300)]
        for a, b in cas:
            g, u, v = bezout(a, b)
            self.assertEqual(g, gcd(a, b), (a, b))
            self.assertEqual(a * u + b * v, g, (a, b))

    def test_inverses_aleatoires(self):
        """Comparaison avec la recherche exhaustive pour de petits modules."""
        with SansPow():
            for m in range(1, 60):
                for a in range(-70, 70):
                    attendu = next((x for x in range(m) if (a * x - 1) % m == 0), None)
                    self.assertEqual(inverse_modulaire(a, m), attendu, (a, m))

    def test_grand_inverse(self):
        """Un module premier de 19 chiffres."""
        p = 1_000_000_000_000_000_003
        with SansPow():
            x = inverse_modulaire(123_456_789_123_456_789, p)
        self.assertEqual(123_456_789_123_456_789 * x % p, 1)

    def test_puissances_sans_pow(self):
        """Exposants jusqu'à 10¹⁸, sans pow."""
        rng = random.Random(11420)
        cas = [(rng.randint(-10**9, 10**9), rng.randint(0, 10**18), rng.randint(1, 10**12)) for _ in range(300)]
        attendus = [pow(a, e, m) for a, e, m in cas]
        with SansPow():
            obtenus = [puissance_modulaire(a, e, m) for a, e, m in cas]
            self.assertEqual(puissance_modulaire(0, 0, 7), 1)
            self.assertEqual(puissance_modulaire(7, 1, 7), 0)
        self.assertEqual(obtenus, attendus)


if __name__ == "__main__":
    unittest.main()
