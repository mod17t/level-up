import unittest
from itertools import count, islice

from telemetrie import alertes, lire_trames, resume


LIGNES = [
    "# passerelle, 14 mars",
    "R-07;12:00:00;21.0;3.0",
    "R-12;12:00:00;55.0;6.5",
    "R-07;12:00:01;19.5;3.0",
    "R-12;12:00:01;54.9;7.0",
    "R-07;12:00:02;19.0;3.1",
]


class TestTelemetrie(unittest.TestCase):
    def test_lire(self):
        """Les trames valides, converties."""
        self.assertEqual(list(lire_trames(LIGNES))[:2], [("R-07", "12:00:00", 21.0, 3.0), ("R-12", "12:00:00", 55.0, 6.5)])

    def test_alertes(self):
        """Une alerte par épisode, dans l'ordre des trames."""
        self.assertEqual(list(alertes(lire_trames(LIGNES))), [("vitesse", "R-12", "12:00:00"), ("batterie", "R-07", "12:00:01")])

    def test_resume(self):
        """Nombre de trames et charge minimale par robot."""
        self.assertEqual(resume(lire_trames(LIGNES)), {"R-07": {"trames": 3, "charge_min": 19.0}, "R-12": {"trames": 2, "charge_min": 54.9}})

    def test_flux_sans_fin(self):
        """Les alertes arrivent même si le flux ne s'arrête jamais."""
        flux = (f"R-1;t{i};{100 - i};1.0" for i in count())
        self.assertEqual(next(alertes(lire_trames(flux))), ("batterie", "R-1", "t81"))
