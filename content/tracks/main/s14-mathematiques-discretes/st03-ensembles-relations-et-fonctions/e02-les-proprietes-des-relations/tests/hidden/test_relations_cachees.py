import itertools
import random
import unittest

from relations import antisymetrique, classes, fermeture_transitive, transitive


def transitive_naive(E, R):
    return all((x, z) in R for x in E for y in E for z in E if (x, y) in R and (y, z) in R)


def fermeture_naive(E, R):
    F = set(R)
    while True:
        ajout = {(x, z) for (x, y) in F for (y2, z) in F if y == y2} - F
        if not ajout:
            return F
        F |= ajout


class TestRelationsCachees(unittest.TestCase):
    def test_cas_limites(self):
        """La relation vide est antisymétrique et transitive ; l'égalité est les deux."""
        self.assertTrue(antisymetrique(set()))
        self.assertTrue(transitive(set()))
        egalite = {(x, x) for x in range(5)}
        self.assertTrue(antisymetrique(egalite))
        self.assertTrue(transitive(egalite))
        self.assertEqual(classes(set(range(3)), {(x, x) for x in range(3)}), [[0], [1], [2]])

    def test_non_reflexive_ou_non_transitive(self):
        """Il manque (2, 2), ou il manque (0, 2)."""
        E = {0, 1, 2}
        with self.assertRaises(ValueError):
            classes(E, {(0, 0), (1, 1), (0, 1), (1, 0)})
        R = {(x, x) for x in E} | {(0, 1), (1, 0), (1, 2), (2, 1)}
        with self.assertRaises(ValueError):
            classes(E, R)

    def test_fermeture_d_un_cycle(self):
        """Sur un cycle, chaque élément s'atteint lui-même."""
        E = {0, 1, 2}
        self.assertEqual(fermeture_transitive(E, {(0, 1), (1, 2), (2, 0)}), set(itertools.product(E, E)))
        self.assertEqual(fermeture_transitive({0, 1, 5}, {(0, 1)}), {(0, 1)})

    def test_comparaison_aleatoire(self):
        """Des relations tirées au hasard, comparées aux définitions."""
        rng = random.Random(1122)
        for _ in range(120):
            n = rng.randint(1, 7)
            E = set(range(n))
            R = {(x, y) for x in E for y in E if rng.random() < 0.3}
            self.assertEqual(transitive(R), transitive_naive(E, R), R)
            self.assertEqual(antisymetrique(R), all(not ((x, y) in R and (y, x) in R) or x == y for x in E for y in E), R)
            self.assertEqual(fermeture_transitive(E, R), fermeture_naive(E, R), R)

    def test_classes_aleatoires(self):
        """Des partitions tirées au hasard, retrouvées à partir de leur relation."""
        rng = random.Random(11220)
        for _ in range(40):
            n = rng.randint(1, 12)
            etiquette = {x: rng.randint(0, 3) for x in range(n)}
            E = set(range(n))
            R = {(x, y) for x in E for y in E if etiquette[x] == etiquette[y]}
            attendu = sorted(sorted(x for x in E if etiquette[x] == e) for e in set(etiquette.values()))
            self.assertEqual(classes(E, R), attendu)

    def test_registre_de_taille_reelle(self):
        """Une chaîne de 400 éléments et une équivalence de 200 éléments."""
        E = set(range(400))
        F = fermeture_transitive(E, {(i, i + 1) for i in range(399)})
        self.assertEqual(len(F), 400 * 399 // 2)
        self.assertIn((0, 399), F)
        self.assertNotIn((5, 5), F)
        E2 = set(range(200))
        R = {(x, y) for x in E2 for y in E2 if x % 4 == y % 4}
        self.assertTrue(transitive(R))
        self.assertEqual(len(classes(E2, R)), 4)


if __name__ == "__main__":
    unittest.main()
