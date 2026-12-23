import unittest

from ville import chemin_vers, resume, zone_la_plus_profonde


def z(nom, colis=(), *sous):
    return {"nom": nom, "colis": list(colis), "sous_zones": list(sous)}


def chaine(n, colis=(1.0,)):
    """n zones imbriquées : c1 contient c2, qui contient c3…"""
    zone = z(f"c{n}", colis)
    for i in range(n - 1, 0, -1):
        zone = z(f"c{i}", colis, zone)
    return zone


VILLE = z("ville", [2.0],
          z("nord", [1.5, 3.0], z("gare", [4.0]), z("parc")),
          z("sud", [], z("port", [], z("quai"))))


class TestVille(unittest.TestCase):
    def test_resume(self):
        """Zones, colis, poids et profondeur de la ville."""
        self.assertEqual(resume(VILLE), {"zones": 7, "colis": 4, "poids": 10.5, "profondeur": 4})

    def test_la_plus_profonde(self):
        """Le quai est seul au quatrième niveau."""
        self.assertEqual(zone_la_plus_profonde(VILLE), "quai")

    def test_chemin(self):
        """Le chemin de la racine au quai."""
        self.assertEqual(chemin_vers(VILLE, "quai"), ["ville", "sud", "port", "quai"])
        self.assertIsNone(chemin_vers(VILLE, "aeroport"))

    def test_trois_mille_niveaux(self):
        """Une chaîne de 3000 niveaux."""
        ville = chaine(3000)
        self.assertEqual(resume(ville), {"zones": 3000, "colis": 3000, "poids": 3000.0, "profondeur": 3000})
        self.assertEqual(zone_la_plus_profonde(ville), "c3000")
        self.assertEqual(len(chemin_vers(ville, "c3000")), 3000)
