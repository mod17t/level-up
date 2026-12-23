import random
import unittest

from tournees import forme_canonique, regrouper


def meme_tournee(a, b):
    if len(a) != len(b):
        return False
    return any(s[i:] + s[:i] == tuple(b) for s in (tuple(a), tuple(a)[::-1]) for i in range(max(len(a), 1)))


class TestTourneesCachees(unittest.TestCase):
    def test_arrets_repetes(self):
        """Un arrêt visité deux fois."""
        self.assertEqual(forme_canonique((1, 2, 1, 3)), forme_canonique((3, 1, 2, 1)))
        self.assertNotEqual(forme_canonique((1, 1, 2, 2)), forme_canonique((1, 2, 1, 2)))

    def test_petites_tournees(self):
        """Un ou deux arrêts."""
        self.assertEqual(forme_canonique((7,)), forme_canonique((7,)))
        self.assertNotEqual(forme_canonique((7,)), forme_canonique((8,)))
        self.assertEqual(forme_canonique((9, 4)), forme_canonique((4, 9)))
        self.assertNotEqual(forme_canonique((4,)), forme_canonique((4, 4)))

    def test_si_et_seulement_si(self):
        """Toutes les paires de petites tournées tirées au hasard."""
        rng = random.Random(1123)
        tournees = [tuple(rng.randint(0, 2) for _ in range(rng.randint(1, 5))) for _ in range(150)]
        for a in tournees:
            for b in tournees:
                self.assertEqual(forme_canonique(a) == forme_canonique(b), meme_tournee(a, b), (a, b))

    def test_regroupement_aleatoire(self):
        """Des tournées mélangées par rotation et retournement."""
        rng = random.Random(11230)
        bases = [tuple(rng.sample(range(50), rng.randint(3, 8))) for _ in range(30)]
        tournees, classe = [], []
        for _ in range(200):
            k = rng.randrange(len(bases))
            t = bases[k]
            i = rng.randrange(len(t))
            t = t[i:] + t[:i]
            if rng.random() < 0.5:
                t = t[::-1]
            tournees.append(t)
            classe.append(k)
        attendu = {}
        for i, k in enumerate(classe):
            attendu.setdefault(k, []).append(i)
        self.assertEqual(regrouper(tournees), sorted(attendu.values(), key=lambda g: g[0]))
        self.assertEqual(regrouper([]), [])

    def test_registre_complet(self):
        """4 000 tournées de 30 arrêts : pas de comparaison de toutes les paires."""
        rng = random.Random(112300)
        bases = [tuple(rng.randrange(1000) for _ in range(30)) for _ in range(2000)]
        tournees = []
        for t in bases + bases:
            i = rng.randrange(30)
            t = t[i:] + t[:i]
            tournees.append(t[::-1] if rng.random() < 0.5 else t)
        groupes = regrouper(tournees)
        self.assertEqual(len(groupes), 2000)
        self.assertTrue(all(g == [g[0], g[0] + 2000] for g in groupes))


if __name__ == "__main__":
    unittest.main()
