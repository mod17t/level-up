import unittest

from recharge import affecter, nombre_d_affectations

CRENEAUX = ["22h", "23h", "00h", "01h"]


class TestRecharge(unittest.TestCase):
    def test_sans_contrainte(self):
        """Sans contrainte, chaque robot prend le premier créneau libre."""
        self.assertEqual(affecter(["R1", "R2"], CRENEAUX, {}, []), {"R1": "22h", "R2": "23h"})

    def test_compatibilites(self):
        """Un robot n'utilise que ses créneaux compatibles."""
        compatibles = {"R1": {"00h", "01h"}, "R2": {"00h"}}
        self.assertEqual(affecter(["R1", "R2"], CRENEAUX, compatibles, []), {"R1": "01h", "R2": "00h"})

    def test_conflit(self):
        """Deux robots en conflit ne rechargent pas sur des créneaux qui se suivent."""
        self.assertEqual(affecter(["R1", "R2"], CRENEAUX, {}, [("R1", "R2")]), {"R1": "22h", "R2": "00h"})

    def test_impossible(self):
        """Plus de robots que de créneaux : None."""
        self.assertIsNone(affecter(["R1", "R2", "R3"], ["22h", "23h"], {}, []))

    def test_nombre(self):
        """Trois robots, trois créneaux, sans contrainte : 6 affectations."""
        self.assertEqual(nombre_d_affectations(["R1", "R2", "R3"], CRENEAUX[:3], {}, []), 6)
