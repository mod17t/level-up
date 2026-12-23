import unittest

from lots import lots


class TestLots(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(lots([10, 1, 2, 7, 6, 1, 5], 8), [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]])

    def test_aucun_lot(self):
        """Aucun lot n'atteint la charge."""
        self.assertEqual(lots([3, 3], 4), [])

    def test_un_seul_colis(self):
        """Un colis pile à la charge."""
        self.assertEqual(lots([4, 9], 9), [[9]])


if __name__ == "__main__":
    unittest.main()
