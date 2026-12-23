import itertools
import random
import unittest

from badges import DROITS, noms, plus_petite_equipe


def taille_minimale(badges, exiges):
    for k in range(len(badges) + 1):
        for equipe in itertools.combinations(range(len(badges)), k):
            if set(exiges) <= {d for r in equipe for d in badges[r]}:
                return k
    return None


class TestBadgesCaches(unittest.TestCase):
    def test_tous_les_droits(self):
        """Le masque plein donne tous les droits, dans l'ordre."""
        self.assertEqual(noms(0b11111111), DROITS)

    def test_rien_d_exige(self):
        """Une mission sans exigence n'a besoin de personne."""
        self.assertEqual(plus_petite_equipe([["quai"]], []), [])
        self.assertEqual(plus_petite_equipe([], []), [])

    def test_aucun_robot(self):
        """Aucun robot pour une mission qui exige un droit."""
        self.assertIsNone(plus_petite_equipe([], ["quai"]))

    def test_listes_non_modifiees(self):
        """Les listes reçues restent intactes."""
        badges = [["quai"], ["tapis", "nuit"]]
        exiges = ["nuit", "quai"]
        plus_petite_equipe(badges, exiges)
        self.assertEqual((badges, exiges), ([["quai"], ["tapis", "nuit"]], ["nuit", "quai"]))

    def test_le_plus_riche_ne_suffit_pas(self):
        """Prendre d'abord le robot qui a le plus de droits demande trois robots ; deux suffisent."""
        badges = [["quai", "tapis", "froid", "nuit"], ["quai", "tapis", "hauteur"], ["froid", "nuit", "douane"]]
        exiges = ["quai", "tapis", "froid", "nuit", "hauteur", "douane"]
        self.assertEqual(plus_petite_equipe(badges, exiges), [1, 2])

    def test_cas_aleatoires(self):
        """Deux cents missions comparées à l'essai des équipes par taille croissante."""
        rng = random.Random(1553)
        for _ in range(200):
            badges = [rng.sample(DROITS, rng.randint(0, 3)) for _ in range(rng.randint(0, 7))]
            exiges = rng.sample(DROITS, rng.randint(0, 5))
            equipe = plus_petite_equipe(badges, exiges)
            attendu = taille_minimale(badges, exiges)
            if attendu is None:
                self.assertIsNone(equipe, (badges, exiges))
            else:
                self.assertEqual(len(equipe), attendu, (badges, exiges))
                self.assertEqual(equipe, sorted(set(equipe)))
                self.assertTrue(set(exiges) <= {d for r in equipe for d in badges[r]}, (badges, exiges))

    def test_seize_robots(self):
        """Seize robots qui n'ont chacun qu'un droit, sauf le dernier qui en a deux."""
        badges = [[DROITS[r % 8]] for r in range(15)] + [["douane", "atelier"]]
        equipe = plus_petite_equipe(badges, DROITS)
        self.assertEqual(len(equipe), 7)
        self.assertEqual(equipe, sorted(set(equipe)))
        self.assertEqual({d for r in equipe for d in badges[r]}, set(DROITS))
        self.assertIsNone(plus_petite_equipe(badges[:6], DROITS))
