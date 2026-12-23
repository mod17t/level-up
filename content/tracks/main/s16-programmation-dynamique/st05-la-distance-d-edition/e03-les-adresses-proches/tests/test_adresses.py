import random
import unittest

from adresses import corrections, distance_bornee

CARNET = ["rue des lilas", "rue des lys", "place du marche", "rue des lilas bis", "avenue du port"]


def ville(graine, nombre):
    tirage = random.Random(graine)
    syllabes = ["ma", "ri", "lo", "ta", "pe", "chu", "vin", "bel", "mon", "sa", "ro", "ne", "du", "fer", "lil"]
    types = ["rue", "avenue", "place", "impasse", "boulevard"]
    vues = set()
    while len(vues) < nombre:
        nom = "".join(tirage.choice(syllabes) for _ in range(tirage.randint(2, 4)))
        vues.add(f"{tirage.randint(1, 99)} {tirage.choice(types)} {nom}")
    return sorted(vues)


class TestAdresses(unittest.TestCase):
    def test_distance_bornee(self):
        """La distance si elle reste sous la limite, None sinon."""
        self.assertEqual(distance_bornee("ru des lillas", "rue des lilas", 2), 2)
        self.assertIsNone(distance_bornee("ru des lillas", "rue des lilas", 1))
        self.assertEqual(distance_bornee("port", "port", 0), 0)

    def test_corrections(self):
        """De la plus proche à la plus lointaine."""
        self.assertEqual(corrections("rue des lis", CARNET, 2), [("rue des lys", 1), ("rue des lilas", 2)])
        self.assertEqual(corrections("x", CARNET, 2), [])

    def test_mille_cinq_cents_adresses(self):
        """Une ville de 1500 adresses, plusieurs saisies."""
        adresses = ville(3, 1500)
        self.assertEqual(corrections("5 plece tapebelvin", adresses, 2), [("5 place tapebelvin", 1)])
        self.assertEqual(corrections("11 impasse vinliln", adresses, 2), [("11 impasse vinlilne", 1), ("1 impasse vinlil", 2)])
        self.assertEqual(corrections("12 rue mariloo", adresses, 2), [])
