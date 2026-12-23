import random
import unittest

from collecte import colis_max, trajet_le_plus_riche

PAS = {"d": (0, 1), "b": (1, 0), "x": (1, 1)}


def plan_aleatoire(graine, hauteur, largeur, motif="..c.#."):
    tirage = random.Random(graine)
    plan = ["".join(tirage.choice(motif) for _ in range(largeur)) for _ in range(hauteur)]
    plan[0] = "." + plan[0][1:]
    plan[-1] = plan[-1][:-1] + "."
    return plan


def colis_du_trajet(test, plan, mouvements):
    i = j = 0
    total = 1 if plan[0][0] == "c" else 0
    for lettre in mouvements:
        di, dj = PAS[lettre]
        i, j = i + di, j + dj
        test.assertTrue(i < len(plan) and j < len(plan[0]) and plan[i][j] != "#", "le trajet sort du plan ou passe par un carrefour fermé")
        total += 1 if plan[i][j] == "c" else 0
    test.assertEqual((i, j), (len(plan) - 1, len(plan[0]) - 1), "le trajet n'arrive pas au coin bas droit")
    return total


class TestCollecte(unittest.TestCase):
    def test_petits_quartiers(self):
        """Les mêmes réponses que la version mémoïsée."""
        self.assertEqual(colis_max(["c.c", ".#c", "c.c"]), 4)
        self.assertEqual(colis_max([".c..", "#c#.", "..c."]), 3)
        self.assertIsNone(colis_max(["..", "##", ".."]))

    def test_trajet(self):
        """Le trajet le plus riche, droite d'abord, puis bas, puis diagonale."""
        self.assertEqual(trajet_le_plus_riche(["c.c", ".#c", "c.c"]), "ddbb")
        self.assertEqual(trajet_le_plus_riche(["c..", ".c.", "..c"]), "dbdb")
        self.assertIsNone(trajet_le_plus_riche(["..", "##", ".."]))

    def test_grand_quartier(self):
        """Un quartier de 120 × 120 : la version récursive n'y arrive pas."""
        plan = plan_aleatoire(1, 120, 120)
        self.assertEqual(colis_max(plan), 107)
        self.assertEqual(colis_du_trajet(self, plan, trajet_le_plus_riche(plan)), 107)
