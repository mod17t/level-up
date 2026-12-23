import unittest

from trajets import colis_max, trajets

QUARTIER_A = ['...###..#.c', 'c.#...#..cc', '.#c......#.', 'cc....c....', '#...#.#...#', '#..cc...c.c',
              '.c.#..cc.#.', 'c....c.#..c', 'c....#.#...', '..#.c...#..', '.#..#..c...']
QUARTIER_B = ['cccc..ccc.', 'c..##..#cc', 'c...cc.cc.', '.cc.#..c.c', '.....#cc#c', '.....#cc..',
              '.#.c.c.c.#', 'c.#...c...', '#c#..c...c', '.ccc.c....', '....c.c#.c']
QUARTIER_FERME = ['c#cccc#ccc.', '##c#cc..c.#', '#c.#.c..c.c', '.cc.ccc..c#', '...cc#..c.c', '.ccc.cc##.#',
                  '..c.c.c.#..', '...c..c.c.#', 'c....#.c.cc']


class TestTrajetsCaches(unittest.TestCase):
    def test_un_seul_carrefour(self):
        """Un quartier d'un seul carrefour : un trajet, sans bouger."""
        self.assertEqual(trajets(["."]), 1)
        self.assertEqual(colis_max(["."]), 0)
        self.assertEqual(colis_max(["c"]), 1)

    def test_depart_ferme(self):
        """Le carrefour de départ est fermé."""
        self.assertEqual(trajets(["#."]), 0)
        self.assertIsNone(colis_max(["#c", "cc"]))

    def test_arrivee_fermee(self):
        """Le carrefour d'arrivée est fermé."""
        self.assertEqual(trajets(["..", ".#"]), 0)
        self.assertIsNone(colis_max(["cc", "c#"]))

    def test_une_ligne(self):
        """Un quartier d'une seule rue."""
        self.assertEqual(trajets(["....c"]), 1)
        self.assertEqual(colis_max(["c.c.c"]), 3)

    def test_le_premier_colis_est_un_piege(self):
        """Aller vers le colis le plus proche ne donne pas le meilleur trajet."""
        self.assertEqual(colis_max([".c...", "#.#..", "##ccc", "###.c"]), 5)

    def test_grands_quartiers(self):
        """Des quartiers de 11 × 11 et 11 × 10 avec des carrefours fermés."""
        self.assertEqual(trajets(QUARTIER_A), 108691)
        self.assertEqual(colis_max(QUARTIER_A), 8)
        self.assertEqual(trajets(QUARTIER_B), 975937)
        self.assertEqual(colis_max(QUARTIER_B), 12)

    def test_grand_quartier_sans_trajet(self):
        """Un grand quartier où aucun trajet n'existe."""
        self.assertEqual(trajets(QUARTIER_FERME), 0)
        self.assertIsNone(colis_max(QUARTIER_FERME))

    def test_appels_successifs(self):
        """Deux plans différents de suite : le second n'hérite pas des résultats du premier."""
        self.assertEqual(trajets(["...", "...", "..."]), 13)
        self.assertEqual(trajets(["...", ".#.", "..."]), 4)
        self.assertEqual(colis_max(["cc", "cc"]), 3)
        self.assertEqual(colis_max(["..", ".."]), 0)
