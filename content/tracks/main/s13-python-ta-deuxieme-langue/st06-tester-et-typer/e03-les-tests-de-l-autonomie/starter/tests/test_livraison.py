import unittest

from livraison import peut_livrer, robots_capables


class TestPeutLivrer(unittest.TestCase):
    def test_livraison_proche(self):
        """Un robot chargé livre un colis tout proche."""
        self.assertTrue(peut_livrer(80, 2))

    # Ajoute tes tests ici : une règle par test, et les frontières.


class TestRobotsCapables(unittest.TestCase):
    pass  # Remplace par tes tests.
