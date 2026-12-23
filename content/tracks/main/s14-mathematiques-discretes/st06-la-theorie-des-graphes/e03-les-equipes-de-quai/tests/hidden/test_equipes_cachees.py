import itertools
import random
import unittest

from equipes import deux_equipes


def preuve_valable(n, incompatibles, reponse):
    sorte, valeur = reponse
    paires = {frozenset(p) for p in incompatibles}
    if sorte == "equipes":
        return len(valeur) == n and all(c in (0, 1) for c in valeur) and all(valeur[u] != valeur[v] for u, v in incompatibles)
    if sorte == "cycle":
        k = len(valeur)
        return (k % 2 == 1 and len(set(valeur)) == k and all(0 <= r < n for r in valeur)
                and all(frozenset((valeur[i], valeur[(i + 1) % k])) in paires for i in range(k)))
    return False


def biparti(n, incompatibles):
    return any(all(c[u] != c[v] for u, v in incompatibles) for c in itertools.product((0, 1), repeat=n))


class TestEquipesCachees(unittest.TestCase):
    def test_sans_incompatibilite(self):
        """Aucune paire : n'importe quelle répartition."""
        self.assertTrue(preuve_valable(3, [], deux_equipes(3, [])))
        self.assertEqual(deux_equipes(0, []), ("equipes", []))

    def test_cycle_impair_dans_un_second_morceau(self):
        """Le conflit est dans une composante qui ne contient pas le robot 0."""
        pair = [(0, 1), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 2)]
        self.assertEqual(deux_equipes(8, pair)[0], "equipes")
        self.assertTrue(preuve_valable(8, pair, deux_equipes(8, pair)))
        impair = [(0, 1), (2, 3), (3, 4), (4, 5), (5, 6), (6, 2)]
        reponse = deux_equipes(7, impair)
        self.assertEqual(reponse[0], "cycle")
        self.assertTrue(preuve_valable(7, impair, reponse))
        self.assertEqual(len(reponse[1]), 5)

    def test_comparaison_exhaustive(self):
        """De petits plans tirés au hasard, comparés à l'essai de toutes les répartitions."""
        rng = random.Random(1153)
        for _ in range(200):
            n = rng.randint(1, 9)
            incompatibles = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < 0.25]
            reponse = deux_equipes(n, incompatibles)
            self.assertTrue(preuve_valable(n, incompatibles, reponse), (n, incompatibles, reponse))
            self.assertEqual(reponse[0] == "equipes", biparti(n, incompatibles), incompatibles)

    def test_grand_plan(self):
        """Une chaîne de 50 000 robots, puis une paire qui ferme un très long cycle impair."""
        n = 50_000
        incompatibles = [(i, i + 1) for i in range(n - 1)]
        reponse = deux_equipes(n, incompatibles)
        self.assertTrue(preuve_valable(n, incompatibles, reponse))
        incompatibles.append((0, n - 2))
        reponse = deux_equipes(n, incompatibles)
        self.assertEqual(reponse[0], "cycle")
        self.assertTrue(preuve_valable(n, incompatibles, reponse))


if __name__ == "__main__":
    unittest.main()
