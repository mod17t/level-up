import unittest

from regles import poids_max, refus, toutes_ces_regles, zones_desservies


class TestRegles(unittest.TestCase):
    def test_poids_max(self):
        """poids_max fabrique une règle sur le poids."""
        regle = poids_max(25)
        self.assertTrue(regle({"poids": 12, "zone": "gare"}))
        self.assertFalse(regle({"poids": 30, "zone": "gare"}))

    def test_zones(self):
        """zones_desservies fabrique une règle sur la zone."""
        regle = zones_desservies(["gare", "nord"])
        self.assertTrue(regle({"poids": 1, "zone": "nord"}))
        self.assertFalse(regle({"poids": 1, "zone": "port"}))

    def test_refus_exemple(self):
        """L'exemple du ticket : deux refus, dans l'ordre du dict."""
        regles = {"poids": poids_max(25), "zone": zones_desservies(["gare", "nord"])}
        self.assertEqual(refus({"poids": 30, "zone": "port"}, regles), ["poids", "zone"])

    def test_toutes(self):
        """toutes_ces_regles combine les règles."""
        regle = toutes_ces_regles(poids_max(10), zones_desservies({"gare"}))
        self.assertTrue(regle({"poids": 10, "zone": "gare"}))
        self.assertFalse(regle({"poids": 11, "zone": "gare"}))
