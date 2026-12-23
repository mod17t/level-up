import random
import unittest
from functools import lru_cache

from codes import moins_de_segments


def exhaustif(code, segments):
    @lru_cache(maxsize=None)
    def m(i):
        if i == len(code):
            return 0
        r = min((1 + m(i + len(s)) for s in segments if code.startswith(s, i)), default=float("inf"))
        return r
    r = m(0)
    return -1 if r == float("inf") else r


class TestCodesCaches(unittest.TestCase):
    def test_glouton_piege(self):
        """Prendre toujours le plus long segment possible ne donne pas le minimum."""
        self.assertEqual(moins_de_segments("ABCD", ["ABC", "AB", "CD"]), 2)
        self.assertEqual(moins_de_segments("AAAAB", ["AAAA", "AA", "AAB"]), 2)

    def test_aucun_segment(self):
        """Sans segment, seul le code vide se découpe."""
        self.assertEqual(moins_de_segments("A", []), -1)
        self.assertEqual(moins_de_segments("", []), 0)

    def test_comparaison_au_hasard(self):
        """De petits codes tirés au hasard, comparés à une recherche mémoïsée."""
        rng = random.Random(10)
        for _ in range(200):
            segments = list({"".join(rng.choice("ab") for _ in range(rng.randint(1, 3))) for _ in range(rng.randint(1, 5))})
            code = "".join(rng.choice("ab") for _ in range(rng.randint(0, 14)))
            self.assertEqual(moins_de_segments(code, segments), exhaustif(code, tuple(segments)), (code, segments))

    def test_une_seule_lettre(self):
        """5 000 « a » : essayer tous les découpages n'en finit pas."""
        segments = ["a" * k for k in range(1, 21)]
        self.assertEqual(moins_de_segments("a" * 5000, segments), 250)
        self.assertEqual(moins_de_segments("a" * 4999 + "b", segments), -1)

    def test_beaucoup_de_segments(self):
        """2 000 segments et un code de 5 000 caractères."""
        rng = random.Random(100)
        segments = list({"".join(rng.choice("xyz") for _ in range(rng.randint(3, 20))) for _ in range(2000)})
        morceaux = [rng.choice(segments) for _ in range(400)]
        code = "".join(morceaux)[:5000]
        r = moins_de_segments(code, segments)
        self.assertTrue(r == -1 or 1 <= r <= len(code))
        complet = "".join(morceaux[:300])
        self.assertLessEqual(moins_de_segments(complet, segments), 300)
        self.assertGreater(moins_de_segments(complet, segments), 0)


if __name__ == "__main__":
    unittest.main()
