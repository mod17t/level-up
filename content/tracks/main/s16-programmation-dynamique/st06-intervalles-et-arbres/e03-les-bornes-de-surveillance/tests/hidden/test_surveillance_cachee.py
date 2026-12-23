import itertools
import random
import unittest

from surveillance import surveillance


def exhaustif(n, rues, couts):
    voisins = [{i} for i in range(n)]
    for a, b in rues:
        voisins[a].add(b)
        voisins[b].add(a)
    meilleur = None
    for choix in itertools.product((0, 1), repeat=n):
        if all(any(choix[w] for w in voisins[v]) for v in range(n)):
            cout = sum(c for c, x in zip(couts, choix) if x)
            meilleur = cout if meilleur is None else min(meilleur, cout)
    return meilleur


def arbre_au_hasard(rng, n):
    rues = []
    for v in range(1, n):
        u = rng.randrange(v)
        rues.append((u, v) if rng.random() < 0.5 else (v, u))
    rng.shuffle(rues)
    return rues


class TestSurveillanceCachee(unittest.TestCase):
    def test_racine_qui_attend(self):
        """Le carrefour 0 au bout d'une avenue : il ne peut pas attendre un parent qu'il n'a pas."""
        self.assertEqual(surveillance(2, [(0, 1)], [3, 4]), 3, "le carrefour 0 doit être surveillé lui aussi")
        self.assertEqual(surveillance(4, [(0, 1), (1, 2), (2, 3)], [1, 9, 9, 1]), 2, "une avenue de quatre carrefours se surveille par ses deux bouts")

    def test_etoile_a_centre_cher(self):
        """Une étoile au centre très cher : une borne sur chaque branche."""
        rues = [(0, i) for i in range(1, 6)]
        self.assertEqual(surveillance(6, rues, [100, 1, 1, 1, 1, 1]), 5, "le centre cher ne vaut pas mieux que les cinq branches")
        self.assertEqual(surveillance(6, rues, [4, 1, 1, 1, 1, 1]), 4, "ici, le centre seul est le moins cher")

    def test_comparaison_exhaustive(self):
        """De petits réseaux tirés au hasard, comparés à l'essai de tous les ensembles de bornes."""
        rng = random.Random(1463)
        for _ in range(200):
            n = rng.randint(1, 9)
            rues = arbre_au_hasard(rng, n)
            couts = [rng.randint(1, 9) for _ in range(n)]
            copie = (list(rues), list(couts))
            self.assertEqual(surveillance(n, rues, couts), exhaustif(n, rues, couts), "le coût n'est pas le plus petit possible")
            self.assertEqual((rues, couts), copie, "une liste reçue a été modifiée")

    def test_longue_avenue(self):
        """Cinquante mille carrefours en enfilade, numérotés dans le désordre."""
        rng = random.Random(1464)
        n = 50_000
        noms = list(range(n))
        rng.shuffle(noms)
        rues = [(noms[i], noms[i + 1]) for i in range(n - 1)]
        couts = [1] * n
        self.assertEqual(surveillance(n, rues, couts), (n + 2) // 3, "une avenue de n carrefours de même coût demande environ n / 3 bornes")

    def test_grand_arbre(self):
        """Cent mille carrefours en arbre au hasard, coûts variés."""
        rng = random.Random(1465)
        n = 100_000
        rues = arbre_au_hasard(rng, n)
        couts = [rng.randint(1, 1000) for _ in range(n)]
        self.assertEqual(surveillance(n, rues, couts), REFERENCE, "le coût n'est pas le plus petit possible")


REFERENCE = 14269324

if __name__ == "__main__":
    unittest.main()
