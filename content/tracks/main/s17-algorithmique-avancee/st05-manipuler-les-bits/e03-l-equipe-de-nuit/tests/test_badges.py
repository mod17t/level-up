import unittest

from badges import masque, noms, plus_petite_equipe


def couvre(badges, equipe, exiges):
    return set(exiges) <= {d for r in equipe for d in badges[r]}


class TestBadges(unittest.TestCase):
    def test_noms(self):
        """Lire les droits d'un masque."""
        self.assertEqual(noms(0b1010), ["tapis", "nuit"])
        self.assertEqual(noms(0), [])
        self.assertEqual(noms(masque(["atelier", "quai"])), ["quai", "atelier"])

    def test_masque_invalide(self):
        """Un masque négatif ou trop grand est refusé."""
        with self.assertRaises(ValueError):
            noms(-1)
        with self.assertRaises(ValueError):
            noms(1 << 8)

    def test_equipe(self):
        """Deux robots suffisent, un seul non."""
        badges = [["quai", "tapis"], ["froid"], ["tapis", "froid", "nuit"], ["quai"]]
        equipe = plus_petite_equipe(badges, ["quai", "froid", "nuit"])
        self.assertEqual(len(equipe), 2)
        self.assertTrue(couvre(badges, equipe, ["quai", "froid", "nuit"]))

    def test_impossible(self):
        """Personne n'a le droit de douane."""
        self.assertIsNone(plus_petite_equipe([["quai"], ["tapis"]], ["douane"]))
