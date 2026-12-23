import itertools
import random
import unittest

from compilation import ordre_de_compilation


def plus_petit_ordre_exhaustif(modules, dependances):
    for ordre in itertools.permutations(sorted(modules)):
        rang = {m: i for i, m in enumerate(ordre)}
        if all(rang[a] < rang[b] for a, b in dependances):
            return list(ordre)
    return None


class TestCompilationCache(unittest.TestCase):
    def test_pas_seulement_les_racines_triees(self):
        """Le plus petit nom compilable à chaque étape, pas un tri par niveaux."""
        modules = ["c", "b", "a"]
        self.assertEqual(ordre_de_compilation(modules, [("b", "a")]), ["b", "a", "c"])

    def test_paires_repetees(self):
        """Une dépendance listée deux fois."""
        self.assertEqual(ordre_de_compilation(["x", "y"], [("y", "x"), ("y", "x")]), ["y", "x"])

    def test_cycle_partiel(self):
        """Un cycle dans une partie seulement : aucun ordre complet."""
        modules = ["a", "b", "c", "d"]
        self.assertIsNone(ordre_de_compilation(modules, [("a", "b"), ("c", "d"), ("d", "c")]))

    def test_comparaison_exhaustive(self):
        """De petits projets tirés au hasard, comparés à l'essai de tous les ordres."""
        rng = random.Random(9)
        for _ in range(80):
            n = rng.randint(1, 6)
            modules = rng.sample("abcdefgh", n)
            deps = [(a, b) for a in modules for b in modules if a != b and rng.random() < 0.25]
            self.assertEqual(ordre_de_compilation(modules, deps), plus_petit_ordre_exhaustif(modules, deps), deps)

    def test_listes_non_modifiees(self):
        """Les listes reçues sont intactes."""
        modules, deps = ["b", "a"], [("b", "a")]
        ordre_de_compilation(modules, deps)
        self.assertEqual((modules, deps), (["b", "a"], [("b", "a")]))

    def test_grand_projet(self):
        """30 000 modules, 60 000 dépendances, puis le même projet avec un cycle."""
        rng = random.Random(90)
        n = 30_000
        noms = [f"m{i:06d}" for i in range(n)]
        rng.shuffle(noms)
        deps = []
        for _ in range(60_000):
            i, j = rng.randrange(n), rng.randrange(n)
            if i != j:
                deps.append((noms[min(i, j)], noms[max(i, j)]))
        ordre = ordre_de_compilation(noms, deps)
        self.assertEqual(len(ordre), n)
        rang = {m: i for i, m in enumerate(ordre)}
        self.assertTrue(all(rang[a] < rang[b] for a, b in deps))
        sans_prerequis = set(noms) - {b for _, b in deps}
        self.assertEqual(ordre[0], min(sans_prerequis))
        self.assertIsNone(ordre_de_compilation(noms, deps + [(deps[0][1], deps[0][0])]))


if __name__ == "__main__":
    unittest.main()
