import random
import unittest

from pics import jours_avant_pic


def naif(v):
    r = []
    for i, x in enumerate(v):
        d = next((j - i for j in range(i + 1, len(v)) if v[j] > x), 0)
        r.append(d)
    return r


class TestPicsCaches(unittest.TestCase):
    def test_comparaison_avec_le_calcul_naif(self):
        """Des séries tirées au hasard, avec beaucoup d'égalités."""
        rng = random.Random(6)
        for _ in range(300):
            v = [rng.randint(0, 6) for _ in range(rng.randint(0, 30))]
            self.assertEqual(jours_avant_pic(v), naif(v), v)

    def test_liste_non_modifiee(self):
        """La liste reçue est intacte."""
        v = [3, 1, 4, 1, 5]
        jours_avant_pic(v)
        self.assertEqual(v, [3, 1, 4, 1, 5])

    def test_decroissante_puis_pic(self):
        """200 000 minutes en baisse, puis un pic : chaque minute attend jusqu'au bout."""
        n = 200_000
        v = list(range(n, 0, -1)) + [n + 1]
        r = jours_avant_pic(v)
        self.assertEqual(r[0], n)
        self.assertEqual(r[n - 1], 1)
        self.assertEqual(r[-1], 0)

    def test_plateau_geant(self):
        """200 000 minutes égales : aucune n'est dépassée."""
        self.assertEqual(jours_avant_pic([7] * 200_000), [0] * 200_000)


if __name__ == "__main__":
    unittest.main()
