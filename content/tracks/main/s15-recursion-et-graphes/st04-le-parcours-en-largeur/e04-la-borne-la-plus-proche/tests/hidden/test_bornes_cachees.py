import unittest

from bornes import case_la_plus_isolee, distances_aux_bornes, longueur_du_trajet


class TestBornesCachees(unittest.TestCase):
    def test_case_sans_borne_accessible(self):
        """Une poche fermée sans borne : None dans les distances."""
        plan = ["B.#..", "..#..", "##..."]
        self.assertEqual(distances_aux_bornes(plan)[0][3], None)
        self.assertEqual(distances_aux_bornes(plan)[1][1], 2)

    def test_sans_aucune_borne(self):
        """Aucune borne : que des None, et pas de case la plus isolée."""
        plan = ["...", "..."]
        self.assertEqual(distances_aux_bornes(plan), [[None] * 3, [None] * 3])
        self.assertIsNone(case_la_plus_isolee(plan))

    def test_trajet_sur_obstacle(self):
        """Un départ ou une arrivée sur un obstacle : None."""
        plan = ["..#", "..."]
        self.assertIsNone(longueur_du_trajet(plan, (0, 2), (0, 0)))
        self.assertIsNone(longueur_du_trajet(plan, (0, 0), (0, 2)))

    def test_trajet_vers_soi_et_hors_plan(self):
        """Vers soi-même : 0 étape ; une case hors du plan : None."""
        plan = ["...", "..."]
        self.assertEqual(longueur_du_trajet(plan, (1, 1), (1, 1)), 0)
        self.assertIsNone(longueur_du_trajet(plan, (0, 0), (5, 5)))
        self.assertIsNone(longueur_du_trajet(plan, (0, 0), (-1, 0)))

    def test_egalite_la_plus_haute_puis_la_plus_a_gauche(self):
        """Deux cases à égale distance : la plus haute, puis la plus à gauche."""
        self.assertEqual(case_la_plus_isolee(["..B.."]), (0, 0))
        self.assertEqual(case_la_plus_isolee([".", "B", "."]), (0, 0))

    def test_le_plus_court_contourne(self):
        """La borne la plus proche à vol d'oiseau n'est pas la plus proche à pied."""
        plan = [
            "B#...",
            ".#.#.",
            "...#B",
        ]
        self.assertEqual(distances_aux_bornes(plan)[0][2], 4)

    def test_grand_plan(self):
        """Un plan de 150 × 150 avec des bornes aux quatre coins."""
        ligne = "." * 150
        plan = ["B" + "." * 148 + "B"] + [ligne] * 148 + ["B" + "." * 148 + "B"]
        d = distances_aux_bornes(plan)
        self.assertEqual(d[75][75], 148)
        self.assertEqual(case_la_plus_isolee(plan), (74, 74))
        self.assertEqual(longueur_du_trajet(plan, (0, 0), (149, 149)), 298)
