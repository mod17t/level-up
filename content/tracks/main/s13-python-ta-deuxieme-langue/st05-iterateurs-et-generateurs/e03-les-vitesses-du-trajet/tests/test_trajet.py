import unittest
from itertools import count, islice

from trajet import distance_totale, exces, vitesses


TRAJET = [(0, 0.0, 0.0), (10, 30.0, 40.0), (20, 30.0, 40.0), (25, 30.0, 70.0)]


class TestTrajet(unittest.TestCase):
    def test_vitesses(self):
        """Une vitesse par paire de trames consécutives."""
        self.assertEqual(list(vitesses(TRAJET)), [(10, 5.0), (20, 0.0), (25, 6.0)])

    def test_exces(self):
        """Les vitesses au-dessus de la limite."""
        self.assertEqual(list(exces(TRAJET, 5.0)), [(25, 6.0)])

    def test_distance(self):
        """La distance totale du trajet."""
        self.assertEqual(distance_totale(TRAJET), 80.0)

    def test_flux_sans_fin(self):
        """vitesses fonctionne sur un flux sans fin."""
        flux = ((t, 2.0 * t, 0.0) for t in count())
        self.assertEqual(list(islice(vitesses(flux), 3)), [(1, 2.0), (2, 2.0), (3, 2.0)])
