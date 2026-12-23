import random
import unittest

from missions import missions_rentables

NUIT = [("livraison", 1, 10, 100), ("tri", 2, 4, 10), ("recharge", 5, 7, 10), ("ronde", 8, 9, 10)]


def nuit_aleatoire(graine, nombre):
    tirage = random.Random(graine)
    missions = []
    for k in range(nombre):
        debut = tirage.randint(0, 200000)
        missions.append((f"M{k:05d}", debut, debut + tirage.randint(1, 300), tirage.randint(1, 100)))
    return missions


class TestMissions(unittest.TestCase):
    def verifier(self, missions, resultat, attendu):
        valeur, noms = resultat
        self.assertEqual(valeur, attendu)
        fiche = {m[0]: m for m in missions}
        gardees = [fiche[nom] for nom in noms]
        self.assertEqual([m[1] for m in gardees], sorted(m[1] for m in gardees), "par heure de début")
        for avant, apres in zip(gardees, gardees[1:]):
            self.assertLessEqual(avant[2], apres[1], "deux missions se chevauchent")
        self.assertEqual(sum(m[3] for m in gardees), valeur)

    def test_une_grosse_mission(self):
        """Une mission à 100 vaut mieux que trois à 10."""
        self.assertEqual(missions_rentables(NUIT), (100, ["livraison"]))

    def test_trois_petites(self):
        """Trois missions à 10 valent mieux qu'une à 25."""
        nuit = [("a", 1, 10, 25)] + NUIT[1:]
        self.assertEqual(missions_rentables(nuit), (30, ["tri", "recharge", "ronde"]))

    def test_bout_a_bout(self):
        """Une mission peut commencer à l'heure exacte où finit la précédente."""
        self.assertEqual(missions_rentables([("a", 0, 5, 3), ("b", 5, 9, 4)]), (7, ["a", "b"]))

    def test_aucune_mission(self):
        """Une nuit sans mission."""
        self.assertEqual(missions_rentables([]), (0, []))

    def test_grande_nuit(self):
        """10 000 missions."""
        missions = nuit_aleatoire(21, 10000)
        self.verifier(missions, missions_rentables(missions), 128909)
