import random
import unittest

from quais import Quais


class TestQuaisCaches(unittest.TestCase):
    def test_egalite(self):
        """À charge égale, le plus petit numéro l'emporte."""
        quais = Quais([4, 2, 2, 7, 2])
        self.assertEqual(quais.moins_charge(0, 5), 1)
        self.assertEqual(quais.moins_charge(2, 5), 2)
        quais.charger(1, 1)
        self.assertEqual(quais.moins_charge(0, 5), 2)

    def test_la_charge_remonte(self):
        """Le quai le moins chargé reçoit des colis et cède sa place."""
        quais = Quais([6, 1, 6, 6])
        quais.charger(1, 10)
        self.assertEqual(quais.moins_charge(0, 4), 0)
        self.assertEqual(quais.charge(1), 11)

    def test_plage_vide(self):
        """Une plage vide lève ValueError."""
        quais = Quais([1, 2, 3])
        with self.assertRaises(ValueError):
            quais.moins_charge(2, 2)
        with self.assertRaises(ValueError):
            quais.moins_charge(3, 1)

    def test_refus_sans_trace(self):
        """Un retrait refusé ne change ni la charge, ni les totaux, ni le quai le moins chargé."""
        quais = Quais([3, 5, 4])
        with self.assertRaises(ValueError):
            quais.charger(0, -4)
        self.assertEqual(quais.total(0, 3), 12)
        self.assertEqual(quais.moins_charge(0, 3), 0)

    def test_un_seul_quai(self):
        """Un centre d'un seul quai."""
        quais = Quais([0])
        quais.charger(0, 5)
        quais.charger(0, -5)
        self.assertEqual(quais.moins_charge(0, 1), 0)
        self.assertEqual(quais.total(0, 1), 0)

    def test_operations_aleatoires(self):
        """Des milliers d'opérations comparées à une simple liste, pour des tailles impaires."""
        rng = random.Random(1523)
        for n in (1, 2, 3, 5, 7, 13, 30):
            charges = [rng.randint(0, 6) for _ in range(n)]
            quais = Quais(charges)
            for _ in range(400):
                q = rng.randrange(n)
                colis = rng.randint(-4, 6)
                if charges[q] + colis < 0:
                    with self.assertRaises(ValueError):
                        quais.charger(q, colis)
                else:
                    quais.charger(q, colis)
                    charges[q] += colis
                g = rng.randrange(n)
                d = rng.randint(g + 1, n)
                attendu = min(range(g, d), key=lambda i: (charges[i], i))
                self.assertEqual(quais.moins_charge(g, d), attendu, (charges, g, d))
                self.assertEqual(quais.total(g, d), sum(charges[g:d]))

    def test_grand_centre_qui_se_vide(self):
        """Cinq mille quais remplis puis vidés par l'arrière."""
        n = 5_000
        quais = Quais([2] * n)
        for q in range(n - 1, -1, -1):
            quais.charger(q, -1)
            self.assertEqual(quais.moins_charge(0, n), q)
        self.assertEqual(quais.total(0, n), n)
