import itertools
import random
import unittest
from collections import Counter

from liaisons import arbre_couvrant


def relie_tout(n, choisies):
    parent = list(range(n))

    def trouver(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    groupes = n
    for a, b, _ in choisies:
        ra, rb = trouver(a), trouver(b)
        if ra != rb:
            parent[ra] = rb
            groupes -= 1
    return groupes == 1


def reponse_valable(n, liaisons, reponse):
    cout, retenues = reponse
    if Counter(retenues) - Counter(liaisons):
        return False
    return len(retenues) == n - 1 and relie_tout(n, retenues) and cout == sum(c for _, _, c in retenues)


def optimum(n, liaisons):
    meilleur = None
    for choix in itertools.combinations(liaisons, n - 1):
        if relie_tout(n, choix):
            cout = sum(c for _, _, c in choix)
            meilleur = cout if meilleur is None else min(meilleur, cout)
    return meilleur


class TestLiaisonsCachees(unittest.TestCase):
    def test_tri_par_cout(self):
        """Le premier carrefour d'une liaison ne dit rien de son coût."""
        liaisons = [(0, 1, 9), (1, 2, 1), (0, 2, 2)]
        reponse = arbre_couvrant(3, liaisons)
        self.assertIsNotNone(reponse, "ce quartier peut être relié")
        self.assertEqual(reponse[0], 3, "le coût total n'est pas le plus petit possible")
        self.assertTrue(reponse_valable(3, liaisons, reponse), "les liaisons retenues ne forment pas un arbre couvrant cohérent avec le coût")

    def test_boucles_et_doublons(self):
        """Une liaison d'un carrefour vers lui-même, gratuite, et une liaison en double."""
        liaisons = [(0, 0, 0), (1, 1, 0), (0, 1, 4), (1, 0, 4), (1, 2, 3)]
        reponse = arbre_couvrant(3, liaisons)
        self.assertIsNotNone(reponse, "ce quartier peut être relié")
        self.assertEqual(reponse[0], 7, "une boucle ne relie rien, et une liaison en double ne sert qu'une fois")
        self.assertTrue(reponse_valable(3, liaisons, reponse), "les liaisons retenues ne forment pas un arbre couvrant")

    def test_deux_morceaux(self):
        """Deux morceaux bien reliés chacun, mais aucune liaison entre eux."""
        liaisons = [(0, 1, 1), (1, 2, 1), (0, 2, 1), (3, 4, 1), (4, 5, 2), (3, 5, 1)]
        self.assertIsNone(arbre_couvrant(6, liaisons), "aucune liaison ne relie les deux morceaux")

    def test_comparaison_exhaustive(self):
        """De petits quartiers tirés au hasard, comparés à l'essai de tous les choix de liaisons."""
        rng = random.Random(1302)
        for _ in range(250):
            n = rng.randint(1, 6)
            liaisons = [(rng.randrange(n), rng.randrange(n), rng.randint(0, 6)) for _ in range(rng.randint(0, 9))]
            copie = list(liaisons)
            reponse = arbre_couvrant(n, liaisons)
            self.assertEqual(liaisons, copie, "la liste reçue a été modifiée")
            attendu = optimum(n, liaisons)
            if attendu is None:
                self.assertIsNone(reponse, "ce petit quartier ne peut pas être relié")
            else:
                self.assertIsNotNone(reponse, "ce petit quartier peut être relié")
                self.assertTrue(reponse_valable(n, liaisons, reponse), "les liaisons retenues ne forment pas un arbre couvrant cohérent avec le coût")
                self.assertEqual(reponse[0], attendu, "le coût total n'est pas le plus petit possible")

    def test_grand_quartier(self):
        """Vingt mille carrefours et cent mille liaisons proposées."""
        rng = random.Random(1303)
        n = 20_000
        liaisons = [(i, i + 1, 1_000_000) for i in range(n - 1)]
        liaisons += [(rng.randrange(n), rng.randrange(n), rng.randint(1, 999_999)) for _ in range(100_000 - len(liaisons))]
        rng.shuffle(liaisons)
        reponse = arbre_couvrant(n, liaisons)
        self.assertIsNotNone(reponse, "le grand quartier peut être relié")
        self.assertTrue(reponse_valable(n, liaisons, reponse), "les liaisons retenues ne forment pas un arbre couvrant cohérent avec le coût")
        self.assertEqual(reponse[0], 3_016_619_201, "le coût total n'est pas le plus petit possible")


if __name__ == "__main__":
    unittest.main()
