import unittest

from recharges import plan_de_recharge

ROUTE = [(40, 6), (90, 3), (120, 8), (170, 2), (200, 5), (260, 4)]


class TestRecharges(unittest.TestCase):
    def verifier(self, stations, destination, autonomie, resultat, cout, nombre):
        self.assertIsNotNone(resultat)
        total, arrets = resultat
        self.assertEqual(total, cout)
        self.assertEqual(len(arrets), nombre)
        prix = dict(stations)
        self.assertEqual(sum(prix[km] for km in arrets), cout)
        etapes = [0] + list(arrets) + [destination]
        self.assertEqual(etapes, sorted(etapes))
        for depart, arrivee in zip(etapes, etapes[1:]):
            self.assertLessEqual(arrivee - depart, autonomie)

    def test_route_de_300_km(self):
        """300 km avec 100 km d'autonomie : 9 au mieux, en trois arrêts."""
        self.assertEqual(plan_de_recharge(ROUTE, 300, 100), (9, [90, 170, 260]))

    def test_autonomie_courte(self):
        """60 km d'autonomie : il faut s'arrêter à chaque borne."""
        self.assertEqual(plan_de_recharge(ROUTE, 300, 60), (28, [40, 90, 120, 170, 200, 260]))

    def test_sans_arret(self):
        """La destination est à portée dès le départ."""
        self.assertEqual(plan_de_recharge(ROUTE, 90, 100), (0, []))

    def test_impossible(self):
        """Trop peu de bornes : aucun plan."""
        self.assertIsNone(plan_de_recharge([(50, 1)], 250, 100))

    def test_longue_route(self):
        """2000 bornes sur 200 000 km."""
        from random import Random
        tirage = Random(1)
        kms = sorted(tirage.sample(range(1, 200000), 2000))
        stations = [(km, tirage.randint(0, 20)) for km in kms]
        self.verifier(stations, 200000, 800, plan_de_recharge(stations, 200000, 800), 1160, 331)
