import itertools
import random
import unittest

from bornes import bornes_approchees, bornes_exactes


def couvre(placement, rues):
    p = set(placement)
    return all(u in p or v in p for u, v in rues)


def minimum_exhaustif(n, rues):
    for t in range(n + 1):
        for c in itertools.combinations(range(n), t):
            if couvre(c, rues):
                return t


def ville_plantee(rng, n, k, m):
    """Un minimum d'exactement k : k rues sans bout commun, et toutes les rues touchent les k premiers carrefours."""
    ordre = list(range(n))
    rng.shuffle(ordre)
    centres, autres = ordre[:k], ordre[k:]
    rues = [(centres[i], autres[i]) for i in range(k)]
    while len(rues) < m:
        a = rng.choice(centres)
        b = rng.randrange(n)
        if a != b:
            rues.append((a, b) if rng.random() < 0.5 else (b, a))
    rng.shuffle(rues)
    return rues


class TestBornesCachees(unittest.TestCase):
    def test_petites_villes_au_hasard(self):
        """Des villes tirées au hasard, comparées à l'essai de tous les ensembles."""
        rng = random.Random(1572)
        for _ in range(60):
            n = rng.randint(1, 9)
            rues = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < 0.35]
            minimum = minimum_exhaustif(n, rues)
            exact = bornes_exactes(n, rues, limite=n)
            self.assertTrue(couvre(exact, rues), (n, rues, exact))
            self.assertEqual(len(exact), minimum, (n, rues))
            self.assertEqual(exact, sorted(exact))
            approche = bornes_approchees(n, rues)
            self.assertTrue(couvre(approche, rues), (n, rues, approche))
            self.assertLessEqual(len(approche), 2 * minimum, (n, rues))
            self.assertEqual(len(set(approche)), len(approche))

    def test_quarante_carrefours(self):
        """40 carrefours, 12 bornes au minimum : essayer tous les ensembles ne termine pas."""
        rng = random.Random(40)
        for _ in range(2):
            rues = ville_plantee(rng, 40, 12, 120)
            copie = list(rues)
            exact = bornes_exactes(40, rues)
            self.assertEqual(rues, copie)
            self.assertTrue(couvre(exact, rues))
            self.assertEqual(len(exact), 12)

    def test_limite_plus_basse(self):
        """La limite fournie est respectée quand elle suffit."""
        rues = [(i, i + 1) for i in range(0, 20, 2)]     # 10 rues sans bout commun
        self.assertEqual(len(bornes_exactes(30, rues, limite=10)), 10)

    def test_rues_en_double(self):
        """Une rue listée deux fois, dans un sens puis dans l'autre."""
        rues = [(0, 1), (1, 0), (1, 2)]
        self.assertEqual(bornes_exactes(3, rues), [1])
        self.assertLessEqual(len(bornes_approchees(3, rues)), 2)

    def test_ville_en_deux_rives(self):
        """Seize carrefours d'une rive suffisent à couvrir toutes les rues : au plus 32 bornes."""
        rive = 16
        autre_rive = [list(range(j * i, j * i + i)) for i in range(2, rive + 1) for j in range(rive // i)]
        n = rive + len(autre_rive)
        for sens in (1, -1):
            numero = (lambda c: c) if sens == 1 else (lambda c: n - 1 - c)
            rues = [(numero(u), numero(rive + r)) for r, bouts in enumerate(autre_rive) for u in bouts]
            p = bornes_approchees(n, rues)
            self.assertTrue(couvre(p, rues), "Chaque rue doit avoir une borne à au moins un de ses bouts.")
            self.assertLessEqual(len(p), 2 * rive, "Le placement approché dépasse deux fois le minimum.")

    def test_grande_ville(self):
        """50 000 carrefours, 100 000 rues, minimum connu de 5 000 : au plus 10 000 bornes."""
        rng = random.Random(15)
        rues = ville_plantee(rng, 50_000, 5_000, 100_000)
        p = bornes_approchees(50_000, rues)
        self.assertTrue(couvre(p, rues))
        self.assertLessEqual(len(p), 10_000)
        self.assertEqual(p, sorted(p))


if __name__ == "__main__":
    unittest.main()
