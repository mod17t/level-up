import unittest

from releves import recharge_la_plus_forte, recharge_lente


class TestReleves(unittest.TestCase):
    def test_recharge_lente(self):
        """Hausse d'au plus 5 : 1, 2, 3 ; d'au plus 10 : 1, 10, 20, 30."""
        self.assertEqual(recharge_lente([1, 10, 20, 30, 2, 3], 5), [1, 2, 3])
        self.assertEqual(recharge_lente([1, 10, 20, 30, 2, 3], 10), [1, 10, 20, 30])

    def test_plus_forte(self):
        """La plus forte n'est pas la plus longue."""
        self.assertEqual(recharge_la_plus_forte([1, 2, 3, 100, 4, 5, 6]), (106, [1, 2, 3, 100]))
        self.assertEqual(recharge_la_plus_forte([5, 1, 2, 3, 4]), (10, [1, 2, 3, 4]))

    def test_strictement(self):
        """Des relevés égaux ne forment pas une hausse."""
        self.assertEqual(recharge_lente([7, 7, 7], 3), [7])
        self.assertEqual(recharge_la_plus_forte([7, 7, 7]), (7, [7]))

    def test_vide(self):
        """Aucun relevé."""
        self.assertEqual(recharge_lente([], 3), [])
        self.assertEqual(recharge_la_plus_forte([]), (0, []))
