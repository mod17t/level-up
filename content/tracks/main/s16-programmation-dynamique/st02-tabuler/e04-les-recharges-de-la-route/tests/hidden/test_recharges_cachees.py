import unittest
from random import Random

from recharges import plan_de_recharge


def route(graine, nombre, destination, prix_max):
    tirage = Random(graine)
    kms = sorted(tirage.sample(range(1, destination), nombre))
    return [(km, tirage.randint(0, prix_max)) for km in kms]


class TestRechargesCachees(unittest.TestCase):
    def verifier(self, stations, destination, autonomie, cout, nombre):
        resultat = plan_de_recharge(stations, destination, autonomie)
        self.assertIsNotNone(resultat, "Un plan existe.")
        total, arrets = resultat
        self.assertEqual(total, cout)
        self.assertEqual(len(arrets), nombre)
        prix = dict(stations)
        self.assertTrue(all(km in prix for km in arrets), "Chaque arrêt doit être une borne.")
        self.assertEqual(sum(prix[km] for km in arrets), cout)
        etapes = [0] + list(arrets) + [destination]
        self.assertEqual(etapes, sorted(etapes), "Les arrêts sont donnés dans l'ordre de la route.")
        for depart, arrivee in zip(etapes, etapes[1:]):
            self.assertLessEqual(arrivee - depart, autonomie, "Un tronçon dépasse l'autonomie.")

    def test_bornes_gratuites(self):
        """Des bornes gratuites : à coût égal, le moins d'arrêts."""
        # 60, 90 ou 100 : trois plans optimaux à un arrêt, n'importe lequel convient.
        self.verifier([(30, 0), (60, 0), (90, 0), (100, 0)], 150, 100, 0, 1)

    def test_moins_cher_mais_plus_d_arrets(self):
        """Deux arrêts bon marché valent mieux qu'un arrêt cher."""
        self.assertEqual(plan_de_recharge([(50, 5), (100, 2), (110, 3)], 200, 100), (2, [100]))
        self.assertEqual(plan_de_recharge([(60, 1), (100, 9), (130, 1)], 200, 100), (2, [60, 130]))

    def test_destination_exactement_a_portee(self):
        """Une distance égale à l'autonomie est atteignable."""
        self.assertEqual(plan_de_recharge([], 100, 100), (0, []))
        self.assertEqual(plan_de_recharge([(100, 4)], 200, 100), (4, [100]))

    def test_aucune_borne(self):
        """Aucune borne et une destination trop loin."""
        self.assertIsNone(plan_de_recharge([], 101, 100))

    def test_trou_au_milieu(self):
        """Une route longue avec un trou de plus de 300 km entre deux bornes."""
        self.assertIsNone(plan_de_recharge(route(3, 1500, 100000, 9), 100000, 300))

    def test_longues_routes(self):
        """2000 bornes : prix variés, puis bornes toutes gratuites."""
        self.verifier(route(2, 2000, 150000, 50), 150000, 600, 3084, 333)
        self.verifier(route(4, 2000, 200000, 0), 200000, 1200, 0, 178)

    def test_entree_intacte(self):
        """La liste des bornes n'est pas modifiée."""
        stations = [(40, 6), (90, 3), (170, 2)]
        plan_de_recharge(stations, 250, 100)
        self.assertEqual(stations, [(40, 6), (90, 3), (170, 2)])
