import unittest

from bornes import Bornes


class TestBornes(unittest.TestCase):
    def test_rangee_entiere_apres_demarrage(self):
        """Signalement 1 : le minimum de toutes les bornes, sans aucune mise à jour."""
        bornes = Bornes([7, 3, 9, 4])
        self.assertEqual(bornes.minimum(0, 3), 3)

    def test_niveau_qui_remonte(self):
        """Signalement 2 : la borne la plus basse est réparée."""
        bornes = Bornes([7, 3, 9, 4])
        bornes.modifier(1, 8)
        self.assertEqual(bornes.minimum(0, 3), 4)
        self.assertEqual(bornes.minimum(0, 1), 7)

    def test_bornes_comprises(self):
        """Signalement 3 : la borne d compte."""
        bornes = Bornes([5, 6, 7, 8, 9, 9, 9, 2])
        self.assertEqual(bornes.minimum(3, 7), 2)
        self.assertEqual(bornes.minimum(4, 4), 9)
