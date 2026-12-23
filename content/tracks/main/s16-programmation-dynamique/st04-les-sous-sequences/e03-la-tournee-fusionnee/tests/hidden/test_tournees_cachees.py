import random
import unittest

from tournees import parcours_commun, portion_commune, tournee_fusionnee


def est_sous_sequence(petite, grande):
    reste = iter(grande)
    return all(element in reste for element in petite)


def portion_exhaustive(a, b):
    meilleure = []
    for debut in range(len(a)):
        for fin in range(debut + 1, len(a) + 1):
            morceau = a[debut:fin]
            if len(morceau) > len(meilleure) and any(b[k:k + len(morceau)] == morceau for k in range(len(b))):
                meilleure = morceau
    return meilleure


class TestTourneesCachees(unittest.TestCase):
    def test_petits_cas_au_hasard(self):
        """Trois cents petits cas comparés à une recherche exhaustive."""
        for graine in range(300):
            tirage = random.Random(graine)
            a = [tirage.choice("ABCD") for _ in range(tirage.randint(0, 9))]
            b = [tirage.choice("ABCD") for _ in range(tirage.randint(0, 9))]
            self.assertEqual(portion_commune(a, b), portion_exhaustive(a, b))
            fusion = tournee_fusionnee(a, b)
            self.assertTrue(est_sous_sequence(a, fusion) and est_sous_sequence(b, fusion), "La fusion doit contenir les deux tournées dans leur ordre.")
            self.assertEqual(len(fusion), len(a) + len(b) - len(parcours_commun(a, b)), "La fusion n'est pas la plus courte possible.")

    def test_premiere_portion_dans_a(self):
        """Deux portions de même longueur : la première dans a."""
        self.assertEqual(portion_commune(list("ABXCD"), list("CDYAB")), ["A", "B"])

    def test_tournees_vides(self):
        """Une tournée vide."""
        self.assertEqual(portion_commune([], ["gare"]), [])
        self.assertEqual(tournee_fusionnee([], ["gare", "port"]), ["gare", "port"])
        self.assertEqual(tournee_fusionnee(["gare"], []), ["gare"])

    def test_identiques(self):
        """Deux tournées identiques : la fusion est la tournée elle-même."""
        self.assertEqual(tournee_fusionnee(["a", "b", "c"], ["a", "b", "c"]), ["a", "b", "c"])
        self.assertEqual(portion_commune(["a", "b", "c"], ["a", "b", "c"]), ["a", "b", "c"])

    def test_grandes_tournees(self):
        """Deux autres tournées d'environ 300 carrefours."""
        tirage = random.Random(6)
        bloc = [f"b{k}" for k in range(12)]
        a = [f"c{tirage.randint(0, 40)}" for _ in range(150)] + bloc + [f"c{tirage.randint(0, 40)}" for _ in range(150)]
        b = [f"c{tirage.randint(0, 40)}" for _ in range(200)] + bloc + [f"c{tirage.randint(0, 40)}" for _ in range(80)]
        self.assertEqual(portion_commune(a, b), bloc)
        fusion = tournee_fusionnee(a, b)
        self.assertEqual(len(fusion), 520)
        self.assertTrue(est_sous_sequence(a, fusion) and est_sous_sequence(b, fusion))

    def test_entrees_intactes(self):
        """Les tournées reçues ne sont pas modifiées."""
        a, b = ["gare", "parc"], ["parc", "port"]
        portion_commune(a, b)
        tournee_fusionnee(a, b)
        self.assertEqual((a, b), (["gare", "parc"], ["parc", "port"]))
