import unittest
from dataclasses import FrozenInstanceError

from colis import Colis, ordre_de_chargement


class TestColis(unittest.TestCase):
    def test_colis_valide(self):
        """Un colis valide se construit, avec la priorité 1 par défaut."""
        c = Colis("C-104", 3.5, (40, 30, 20))
        self.assertEqual((c.ident, c.priorite, c.volume_litres), ("C-104", 1, 24.0))

    def test_poids_refuse(self):
        """Un poids de plus de 25 kg est refusé."""
        with self.assertRaises(ValueError) as erreur:
            Colis("C-1", 26, (10, 10, 10))
        self.assertEqual(str(erreur.exception), "poids invalide")

    def test_urgent_est_une_copie(self):
        """urgent() renvoie une copie de priorité 3."""
        c = Colis("C-2", 1.0, (10, 10, 10))
        u = c.urgent()
        self.assertEqual((c.priorite, u.priorite, u.ident), (1, 3, "C-2"))

    def test_fige(self):
        """Le colis est figé."""
        with self.assertRaises(FrozenInstanceError):
            Colis("C-3", 1.0, (10, 10, 10)).poids = 2.0

    def test_ordre(self):
        """Priorité décroissante, puis volume décroissant."""
        lot = [Colis("C-1", 1, (10, 10, 10)), Colis("C-2", 1, (50, 40, 30), 2), Colis("C-3", 1, (10, 10, 10), 2)]
        self.assertEqual([c.ident for c in ordre_de_chargement(lot)], ["C-2", "C-3", "C-1"])
