import unittest

from equipes import plus_grand_groupe, verifier_couverture

RUES = [(0, 1), (1, 2), (2, 3)]


def est_groupe(groupe, affinites):
    liees = {frozenset(p) for p in affinites}
    return all(frozenset((a, b)) in liees for i, a in enumerate(groupe) for b in groupe[i + 1:])


class TestEquipes(unittest.TestCase):
    def test_couverture_valable(self):
        """Chaque rue a une borne à un bout."""
        self.assertTrue(verifier_couverture(4, RUES, [1, 2], 2))

    def test_rue_sans_borne(self):
        """La rue (2, 3) n'a pas de borne."""
        self.assertFalse(verifier_couverture(4, RUES, [1], 2))

    def test_trop_de_bornes(self):
        """Trois bornes pour un budget de deux."""
        self.assertFalse(verifier_couverture(4, RUES, [0, 1, 2], 2))

    def test_exemple_du_ticket(self):
        """Le groupe 0, 1, 2 est lié deux à deux."""
        self.assertEqual(plus_grand_groupe(4, [(0, 1), (1, 2), (0, 2), (2, 3)]), [0, 1, 2])

    def test_groupe_valable(self):
        """Le groupe renvoyé est lié deux à deux et trié."""
        affinites = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3), (3, 4), (4, 5)]
        groupe = plus_grand_groupe(6, affinites)
        self.assertEqual(len(groupe), 4)
        self.assertEqual(groupe, sorted(groupe))
        self.assertTrue(est_groupe(groupe, affinites))


if __name__ == "__main__":
    unittest.main()
