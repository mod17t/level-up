import itertools
import random
import unittest

import equipes
from equipes import plus_grand_groupe, verifier_couverture


def est_groupe(groupe, affinites):
    liees = {frozenset(p) for p in affinites}
    return all(frozenset((a, b)) in liees for i, a in enumerate(groupe) for b in groupe[i + 1:])


def taille_max_groupe(n, affinites):
    for t in range(n, 0, -1):
        for c in itertools.combinations(range(n), t):
            if est_groupe(list(c), affinites):
                return t
    return 0


class TestEquipesCachees(unittest.TestCase):
    def test_certificats_mal_formes(self):
        """Doublons et carrefours hors limites ne sont pas des placements valables."""
        self.assertFalse(verifier_couverture(4, [(0, 1)], [1, 1], 3))
        self.assertFalse(verifier_couverture(4, [(0, 1)], [1, 4], 3))
        self.assertFalse(verifier_couverture(4, [(0, 1)], [-1, 0], 3))

    def test_cas_limites_de_couverture(self):
        """Pas de rue : aucune borne suffit ; budget plus large que nécessaire."""
        self.assertTrue(verifier_couverture(3, [], [], 0))
        self.assertTrue(verifier_couverture(5, [(0, 4), (4, 2)], [4], 3))
        self.assertFalse(verifier_couverture(5, [(0, 4), (3, 2)], [4], 3))

    def test_couverture_sur_un_grand_reseau(self):
        """100 000 rues : la vérification reste linéaire."""
        n = 50_000
        rues = [(i, i + 1) for i in range(n - 1)]
        bornes = list(range(1, n, 2))
        self.assertTrue(verifier_couverture(n, rues, bornes, len(bornes)))
        self.assertFalse(verifier_couverture(n, rues + [(0, 2)], bornes, len(bornes)))

    def test_paires_en_double_et_dans_les_deux_sens(self):
        """Une même affinité répétée ou inversée ne compte qu'une fois."""
        affinites = [(0, 1), (1, 0), (1, 2), (2, 1), (0, 2), (0, 1)]
        self.assertEqual(plus_grand_groupe(3, affinites), [0, 1, 2])

    def test_sans_affinite(self):
        """Sans affinité, un groupe d'un seul robot ; sans robot, une liste vide."""
        self.assertEqual(len(plus_grand_groupe(5, [])), 1)
        self.assertEqual(plus_grand_groupe(0, []), [])

    def test_comparaison_avec_la_recherche_exhaustive(self):
        """Des graphes tirés au hasard, comparés à l'essai de tous les groupes."""
        rng = random.Random(1571)
        for _ in range(60):
            n = rng.randint(1, 9)
            affinites = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < 0.5]
            groupe = plus_grand_groupe(n, affinites)
            self.assertEqual(groupe, sorted(groupe))
            self.assertEqual(len(set(groupe)), len(groupe))
            self.assertTrue(est_groupe(groupe, affinites), (n, affinites, groupe))
            self.assertEqual(len(groupe), taille_max_groupe(n, affinites), (n, affinites))

    def test_passe_par_la_reduction(self):
        """plus_grand_groupe appelle plus_grande_equipe sur le graphe complémentaire."""
        appels = []
        originale = equipes.plus_grande_equipe

        def espion(n, conflits):
            appels.append((n, {frozenset(c) for c in conflits}))
            return originale(n, conflits)

        equipes.plus_grande_equipe = espion
        try:
            plus_grand_groupe(4, [(0, 1), (1, 2), (0, 2), (2, 3)])
        finally:
            equipes.plus_grande_equipe = originale
        self.assertEqual(len(appels), 1)
        self.assertEqual(appels[0], (4, {frozenset((0, 3)), frozenset((1, 3))}))


if __name__ == "__main__":
    unittest.main()
