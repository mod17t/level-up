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
        test.assertTrue(i < len(plan) and j < len(plan[0]) and plan[i][j] != "#", "Le trajet sort du plan ou passe par un carrefour fermé.")
        total += 1 if plan[i][j] == "c" else 0
    test.assertEqual((i, j), (len(plan) - 1, len(plan[0]) - 1), "Le trajet n'arrive pas au coin bas droit.")
    return total


class TestCollecteCachee(unittest.TestCase):
    def test_un_carrefour(self):
        """Un seul carrefour : un trajet vide."""
        self.assertEqual(colis_max(["."]), 0)
        self.assertEqual(trajet_le_plus_riche(["."]), "")
        self.assertEqual(trajet_le_plus_riche(["c"]), "")

    def test_preference(self):
        """À égalité, droite avant bas, bas avant diagonale."""
        self.assertEqual(trajet_le_plus_riche(["...", "...", "..."]), "ddbb")
        self.assertEqual(trajet_le_plus_riche(["..", ".."]), "db")
        self.assertEqual(trajet_le_plus_riche([".#", ".."]), "bd")
        self.assertEqual(trajet_le_plus_riche([".#", "#."]), "x")

    def test_tres_grands_quartiers(self):
        """Des quartiers de 150 × 150, 200 × 80 et 120 × 200."""
        for graine, hauteur, largeur, motif, attendu in [(2, 150, 150, "..c.#.", 145), (3, 200, 80, "..c.#.", 120),
                                                         (4, 120, 200, "..c.#.#.#", 66)]:
            plan = plan_aleatoire(graine, hauteur, largeur, motif)
            self.assertEqual(colis_max(plan), attendu)
            self.assertEqual(colis_du_trajet(self, plan, trajet_le_plus_riche(plan)), attendu)

    def test_grand_quartier_sans_trajet(self):
        """Un quartier de 40 × 200 sans aucun trajet."""
        plan = plan_aleatoire(5, 40, 200)
        self.assertIsNone(colis_max(plan))
        self.assertIsNone(trajet_le_plus_riche(plan))

    def test_arrivee_fermee(self):
        """L'arrivée est fermée."""
        self.assertIsNone(colis_max(["c.", ".#"]))
        self.assertIsNone(trajet_le_plus_riche(["c.", ".#"]))
