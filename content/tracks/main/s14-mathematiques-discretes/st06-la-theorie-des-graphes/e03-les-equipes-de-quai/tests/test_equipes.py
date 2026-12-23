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


class TestEquipes(unittest.TestCase):
    def test_carre(self):
        """Quatre robots en carré : deux équipes."""
        reponse = deux_equipes(4, [(0, 1), (1, 2), (2, 3), (3, 0)])
        self.assertEqual(reponse[0], "equipes")
        self.assertTrue(preuve_valable(4, [(0, 1), (1, 2), (2, 3), (3, 0)], reponse))

    def test_triangle(self):
        """Un triangle : la preuve est le triangle."""
        incompatibles = [(0, 1), (1, 2), (2, 0), (3, 4)]
        reponse = deux_equipes(5, incompatibles)
        self.assertEqual(reponse[0], "cycle")
        self.assertTrue(preuve_valable(5, incompatibles, reponse))
        self.assertEqual(sorted(reponse[1]), [0, 1, 2])


if __name__ == "__main__":
    unittest.main()
