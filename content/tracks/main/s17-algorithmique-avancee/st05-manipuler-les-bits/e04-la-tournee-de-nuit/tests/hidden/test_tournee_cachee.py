import itertools
import random
import unittest

from tournee import plus_courte_tournee


def longueur_de(distances, ordre):
    return sum(distances[a][b] for a, b in zip(ordre, ordre[1:] + ordre[:1]))


def par_essais(distances):
    n = len(distances)
    return min(longueur_de(distances, [0, *p]) for p in itertools.permutations(range(1, n)))


class TestTourneeCachee(unittest.TestCase):
    def verifier(self, distances, attendu):
        longueur, ordre = plus_courte_tournee(distances)
        self.assertEqual(longueur, attendu)
        self.assertEqual(ordre[0], 0)
        self.assertEqual(sorted(ordre), list(range(len(distances))))
        self.assertEqual(longueur_de(distances, ordre), attendu)

    def test_aucun_arret(self):
        """Une tournée sans aucun arrêt est refusée."""
        with self.assertRaises(ValueError):
            plus_courte_tournee([])

    def test_deux_arrets(self):
        """Aller et retour."""
        self.assertEqual(plus_courte_tournee([[0, 4], [7, 0]]), (11, [0, 1]))

    def test_distances_nulles(self):
        """Des arrêts au même endroit."""
        self.verifier([[0, 0, 5], [0, 0, 5], [5, 5, 0]], 10)

    def test_matrice_non_modifiee(self):
        """La matrice reçue reste intacte."""
        distances = [[0, 3, 1], [3, 0, 2], [1, 2, 0]]
        copie = [ligne[:] for ligne in distances]
        plus_courte_tournee(distances)
        self.assertEqual(distances, copie)

    def test_le_plus_proche_d_abord_se_trompe(self):
        """Aller toujours à l'arrêt le plus proche ne donne pas la plus courte tournée."""
        distances = [[0, 1, 2, 3], [1, 0, 1, 100], [2, 1, 0, 1], [3, 100, 1, 0]]
        self.verifier(distances, 6)

    def test_cas_aleatoires(self):
        """Cent tournées de deux à sept arrêts, sens uniques compris, comparées à l'essai de tous les ordres."""
        rng = random.Random(1554)
        for _ in range(100):
            n = rng.randint(2, 7)
            distances = [[0 if a == b else rng.randint(0, 20) for b in range(n)] for a in range(n)]
            self.verifier(distances, par_essais(distances))

    def test_onze_arrets_en_cercle(self):
        """Onze arrêts sur un cercle, mélangés : le tour du cercle."""
        rng = random.Random(15540)
        places = list(range(11))
        rng.shuffle(places)
        distances = [[min(abs(places[a] - places[b]), 11 - abs(places[a] - places[b])) for b in range(11)] for a in range(11)]
        self.verifier(distances, 11)
