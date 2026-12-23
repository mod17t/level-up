import unittest

from quais import Quais


class TestQuais(unittest.TestCase):
    def test_moins_charge(self):
        """Le quai le moins chargé de plusieurs zones."""
        quais = Quais([5, 3, 8, 3, 9, 1])
        self.assertEqual(quais.moins_charge(0, 6), 5)
        self.assertEqual(quais.moins_charge(0, 5), 1)
        self.assertEqual(quais.moins_charge(2, 3), 2)

    def test_charger(self):
        """Décharger un camion change le quai le moins chargé et les totaux."""
        quais = Quais([5, 3, 8, 3])
        quais.charger(1, 4)
        self.assertEqual(quais.charge(1), 7)
        self.assertEqual(quais.moins_charge(0, 4), 3)
        self.assertEqual(quais.total(0, 4), 23)
        quais.charger(3, -3)
        self.assertEqual(quais.total(2, 4), 8)

    def test_charge_negative(self):
        """Retirer plus de colis qu'il n'y en a est refusé."""
        quais = Quais([2])
        with self.assertRaises(ValueError):
            quais.charger(0, -3)
        self.assertEqual(quais.charge(0), 2)

    def test_grand_centre(self):
        """Cinq mille quais et cinq mille camions."""
        n = 5_000
        quais = Quais([0] * n)
        for k in range(n):
            q = quais.moins_charge(k % 1000, n)
            quais.charger(q, 1 + k % 3)
        self.assertEqual(quais.total(0, n), sum(1 + k % 3 for k in range(n)))
        self.assertEqual(quais.moins_charge(0, n), 0)
