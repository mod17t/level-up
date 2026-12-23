import unittest
from itertools import count, islice

from trajet import distance_totale, exces, vitesses


class TestTrajetCache(unittest.TestCase):
    def test_paires_invalides(self):
        """Trame en double ou dans le désordre : paire ignorée."""
        trames = [(0, 0.0, 0.0), (0, 5.0, 0.0), (10, 5.0, 0.0), (8, 0.0, 0.0), (12, 8.0, 6.0)]
        self.assertEqual(list(vitesses(trames)), [(10, 0.0), (12, 2.5)], "Une paire dont le temps écoulé est nul ou négatif est ignorée.")

    def test_distance_compte_toutes_les_paires(self):
        """La distance compte aussi les paires ignorées par vitesses."""
        trames = [(0, 0.0, 0.0), (0, 3.0, 4.0), (5, 3.0, 4.0)]
        self.assertEqual(distance_totale(trames), 5.0, "La distance totale compte toutes les paires consécutives.")

    def test_une_seule_lecture(self):
        """Les fonctions acceptent un itérateur, parcouru une seule fois."""
        trames = [(0, 0.0, 0.0), (4, 0.0, 12.0), (8, 0.0, 24.0)]
        self.assertEqual(distance_totale(iter(trames)), 24.0, "distance_totale fonctionne sur un itérateur.")
        self.assertEqual(list(exces(iter(trames), 2.9)), [(4, 3.0), (8, 3.0)], "exces fonctionne sur un itérateur.")

    def test_exces_paresseux(self):
        """exces fonctionne sur un flux sans fin."""
        flux = ((t, float(t * t), 0.0) for t in count())
        self.assertEqual(list(islice(exces(flux, 4.0), 2)), [(3, 5.0), (4, 7.0)], "exces doit être paresseux pour un flux sans fin.")

    def test_arrondis(self):
        """Vitesse au centième, distance au dixième."""
        trames = [(0, 0.0, 0.0), (3, 1.0, 1.0), (6, 2.0, 2.0)]
        self.assertEqual(list(vitesses(trames)), [(3, 0.47), (6, 0.47)], "La vitesse est arrondie au centième.")
        self.assertEqual(distance_totale(trames), 2.8, "La distance totale est arrondie au dixième.")

    def test_entrees_courtes(self):
        """Zéro ou une trame : aucune vitesse, distance nulle."""
        for trames in ([], [(0, 1.0, 1.0)]):
            with self.subTest(n=len(trames)):
                self.assertEqual((list(vitesses(trames)), distance_totale(trames)), ([], 0.0), "Moins de deux trames : rien à calculer.")
