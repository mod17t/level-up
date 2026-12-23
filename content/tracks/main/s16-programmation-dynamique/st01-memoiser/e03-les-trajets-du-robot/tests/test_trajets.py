import unittest

from trajets import colis_max, trajets


class TestTrajets(unittest.TestCase):
    def test_petit_quartier(self):
        """Un carrefour fermé au centre d'un quartier de 3 × 3."""
        plan = ["...", ".#.", "..."]
        self.assertEqual(trajets(plan), 4)
        self.assertEqual(colis_max(plan), 0)

    def test_colis(self):
        """Le trajet le plus riche ramasse quatre colis."""
        self.assertEqual(colis_max(["c.c", ".#c", "c.c"]), 4)
        self.assertEqual(colis_max([".c..", "#c#.", "..c."]), 3)

    def test_aucun_trajet(self):
        """Une ligne entièrement fermée : aucun trajet."""
        plan = ["..", "##", ".."]
        self.assertEqual(trajets(plan), 0)
        self.assertIsNone(colis_max(plan))

    def test_grand_quartier(self):
        """Un quartier ouvert de 11 × 11 : plus de huit millions de trajets, en un instant."""
        self.assertEqual(trajets(["." * 11] * 11), 8097453)
        self.assertEqual(colis_max(["c" * 11] * 11), 21)
