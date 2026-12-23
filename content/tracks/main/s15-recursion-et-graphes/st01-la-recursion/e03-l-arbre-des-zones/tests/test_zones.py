import unittest

from zones import chemin_vers, profondeur, zones_vides


def z(nom, colis=(), *sous):
    return {"nom": nom, "colis": list(colis), "sous_zones": list(sous)}


VILLE = z("ville", [2.0],
          z("nord", [1.5, 3.0], z("gare", [4.0]), z("parc")),
          z("sud", [], z("port", [], z("quai"))))


class TestZones(unittest.TestCase):
    def test_profondeur(self):
        """La ville a quatre niveaux ; une zone seule, un."""
        self.assertEqual(profondeur(VILLE), 4)
        self.assertEqual(profondeur(z("seule")), 1)

    def test_chemin(self):
        """Le chemin de la racine à la zone, les deux comprises."""
        self.assertEqual(chemin_vers(VILLE, "quai"), ["ville", "sud", "port", "quai"])
        self.assertEqual(chemin_vers(VILLE, "ville"), ["ville"])

    def test_chemin_absent(self):
        """Une zone inconnue : None."""
        self.assertIsNone(chemin_vers(VILLE, "aeroport"))

    def test_zones_vides(self):
        """Les zones sans aucun colis, de haut en bas."""
        self.assertEqual(zones_vides(VILLE), ["parc", "sud", "port", "quai"])
