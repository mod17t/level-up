import random
import unittest

from adresses import corrections, distance, distance_bornee


def ville(graine, nombre):
    tirage = random.Random(graine)
    syllabes = ["ma", "ri", "lo", "ta", "pe", "chu", "vin", "bel", "mon", "sa", "ro", "ne", "du", "fer", "lil"]
    types = ["rue", "avenue", "place", "impasse", "boulevard"]
    vues = set()
    while len(vues) < nombre:
        nom = "".join(tirage.choice(syllabes) for _ in range(tirage.randint(2, 4)))
        vues.add(f"{tirage.randint(1, 99)} {tirage.choice(types)} {nom}")
    return sorted(vues)


class TestAdressesCachees(unittest.TestCase):
    def test_petits_cas_au_hasard(self):
        """Trois cents petits cas comparés à la distance complète."""
        for graine in range(300):
            tirage = random.Random(graine)
            a = "".join(tirage.choice("abc") for _ in range(tirage.randint(0, 7)))
            b = "".join(tirage.choice("abc") for _ in range(tirage.randint(0, 7)))
            limite = tirage.randint(0, 4)
            attendu = distance(a, b)
            self.assertEqual(distance_bornee(a, b, limite), attendu if attendu <= limite else None)

    def test_egalite_dans_l_ordre_du_carnet(self):
        """Deux adresses à la même distance : l'ordre du carnet."""
        carnet = ["rue du parc", "rue du pont", "rue du port"]
        self.assertEqual(corrections("rue du pirt", carnet, 1), [("rue du port", 1)])
        self.assertEqual(corrections("rue du pxrt", carnet, 2), [("rue du port", 1), ("rue du parc", 2), ("rue du pont", 2)])

    def test_saisie_exacte(self):
        """Une saisie exacte arrive en tête, à distance 0."""
        carnet = ["rue des lys", "rue des lis"]
        self.assertEqual(corrections("rue des lis", carnet, 1), [("rue des lis", 0), ("rue des lys", 1)])

    def test_longueurs_trop_differentes(self):
        """Deux chaînes de 3000 caractères sans rien en commun : réponse immédiate."""
        self.assertIsNone(distance_bornee("a" * 3000, "b" * 3000, 2))
        self.assertIsNone(distance_bornee("a" * 10, "a" * 3000, 5))

    def test_autre_ville(self):
        """Une autre ville de 1500 adresses."""
        adresses = ville(4, 1500)
        self.assertEqual(corrections("1 rue lopedus", adresses, 2), [("1 rue lopedu", 1)])
        self.assertEqual(corrections("9 rue fervinferri", adresses, 2), [("99 rue fervinferri", 1)])
        self.assertEqual(corrections("15place lofer", adresses, 2), [("15 place lofer", 1)])

    def test_carnet_intact(self):
        """La liste d'adresses n'est pas modifiée."""
        carnet = ["rue du port", "rue du parc"]
        corrections("rue du pont", carnet, 2)
        self.assertEqual(carnet, ["rue du port", "rue du parc"])
