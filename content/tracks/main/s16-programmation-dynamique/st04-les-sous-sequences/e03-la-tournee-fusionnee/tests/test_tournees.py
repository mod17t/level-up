import random
import unittest

from tournees import portion_commune, tournee_fusionnee

A = ["gare", "parc", "ecole", "port", "mairie"]
B = ["parc", "gare", "port", "mairie", "ecole"]


def est_sous_sequence(petite, grande):
    reste = iter(grande)
    return all(element in reste for element in petite)


class TestTournees(unittest.TestCase):
    def test_portion(self):
        """La plus longue portion contiguë commune."""
        self.assertEqual(portion_commune(A, B), ["port", "mairie"])
        self.assertEqual(portion_commune(list("PARCOURS"), list("COURSE")), list("COURS"))

    def test_portion_absente(self):
        """Rien en commun : portion vide."""
        self.assertEqual(portion_commune(["gare"], ["port"]), [])

    def test_fusion(self):
        """Une tournée qui contient les deux, de 5 + 5 - 3 carrefours."""
        fusion = tournee_fusionnee(A, B)
        self.assertEqual(len(fusion), 7)
        self.assertTrue(est_sous_sequence(A, fusion))
        self.assertTrue(est_sous_sequence(B, fusion))

    def test_grandes_tournees(self):
        """Deux tournées d'environ 300 carrefours qui partagent un bloc de 12."""
        tirage = random.Random(5)
        bloc = [f"b{k}" for k in range(12)]
        a = [f"c{tirage.randint(0, 40)}" for _ in range(150)] + bloc + [f"c{tirage.randint(0, 40)}" for _ in range(150)]
        b = [f"c{tirage.randint(0, 40)}" for _ in range(200)] + bloc + [f"c{tirage.randint(0, 40)}" for _ in range(80)]
        self.assertEqual(portion_commune(a, b), bloc)
        fusion = tournee_fusionnee(a, b)
        self.assertEqual(len(fusion), 525)
        self.assertTrue(est_sous_sequence(a, fusion) and est_sous_sequence(b, fusion))
