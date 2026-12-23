import itertools
import random
import unittest

from lots import lots


def exhaustif(poids, charge):
    trouves = set()
    for t in range(1, len(poids) + 1):
        for c in itertools.combinations(sorted(poids), t):
            if sum(c) == charge:
                trouves.add(c)
    return [list(c) for c in sorted(trouves)]


class TestLotsCaches(unittest.TestCase):
    def test_doublons(self):
        """Des poids répétés ne produisent pas de lots en double."""
        self.assertEqual(lots([2, 5, 2, 1, 2], 5), [[1, 2, 2], [5]])

    def test_liste_non_modifiee(self):
        """La liste reçue est intacte."""
        p = [5, 1, 4]
        lots(p, 5)
        self.assertEqual(p, [5, 1, 4])

    def test_comparaison_exhaustive(self):
        """De petites listes tirées au hasard, comparées à l'essai de toutes les combinaisons."""
        rng = random.Random(11)
        for _ in range(150):
            p = [rng.randint(1, 6) for _ in range(rng.randint(0, 10))]
            charge = rng.randint(1, 15)
            self.assertEqual(lots(p, charge), exhaustif(p, charge), (p, charge))

    def test_trente_colis_identiques(self):
        """30 colis de même poids : un seul lot, mais 2³⁰ sous-ensembles."""
        self.assertEqual(lots([1] * 30, 15), [[1] * 15])

    def test_trente_colis_varies(self):
        """30 colis, beaucoup de répétitions : seuls les lots distincts sont produits."""
        p = [1, 2, 3] * 10
        r = lots(p, 20)
        self.assertEqual(len(r), len({tuple(x) for x in r}))
        self.assertTrue(all(sum(x) == 20 and x == sorted(x) for x in r))
        self.assertEqual(r, sorted(r))
        self.assertEqual(len(r), 32)


if __name__ == "__main__":
    unittest.main()
