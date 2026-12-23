import unittest

from bornes import case_la_plus_isolee, distances_aux_bornes, longueur_du_trajet

PLAN = [
    "B..#.",
    ".#.#.",
    "...#B",
]


class TestBornes(unittest.TestCase):
    def test_distances(self):
        """Chaque case libre, à la borne la plus proche ; None sur les obstacles."""
        self.assertEqual(distances_aux_bornes(PLAN), [
            [0, 1, 2, None, 2],
            [1, None, 3, None, 1],
            [2, 3, 4, None, 0],
        ])

    def test_trajet(self):
        """Du coin haut gauche à la case (2, 2) : quatre étapes."""
        self.assertEqual(longueur_du_trajet(PLAN, (0, 0), (2, 2)), 4)

    def test_trajet_impossible(self):
        """Le mur de la colonne 3 sépare les deux côtés."""
        self.assertIsNone(longueur_du_trajet(PLAN, (0, 0), (0, 4)))

    def test_plus_isolee(self):
        """La case (2, 2) est à quatre étapes de toute borne."""
        self.assertEqual(case_la_plus_isolee(PLAN), (2, 2))
