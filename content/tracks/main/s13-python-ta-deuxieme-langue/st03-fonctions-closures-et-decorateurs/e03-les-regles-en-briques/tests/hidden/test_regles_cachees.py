import unittest

from regles import poids_max, refus, toutes_ces_regles, zones_desservies


class TestReglesCachees(unittest.TestCase):
    def test_deux_regles_independantes(self):
        """Deux règles fabriquées gardent chacune leur limite."""
        legere, lourde = poids_max(5), poids_max(25)
        colis = {"poids": 8, "zone": "gare"}
        self.assertEqual((legere(colis), lourde(colis)), (False, True), "Chaque règle fabriquée garde sa propre limite.")

    def test_zones_lues_une_fois(self):
        """Modifier la liste après coup ne change pas la règle."""
        zones = ["gare"]
        regle = zones_desservies(zones)
        zones.append("port")
        zones.remove("gare")
        self.assertTrue(regle({"poids": 1, "zone": "gare"}), "La règle garde les zones lues à sa fabrication.")
        self.assertFalse(regle({"poids": 1, "zone": "port"}), "La règle garde les zones lues à sa fabrication.")

    def test_zones_depuis_un_generateur(self):
        """Les zones peuvent venir de n'importe quel itérable, même un générateur."""
        regle = zones_desservies(z for z in ["gare", "nord"])
        self.assertTrue(regle({"poids": 1, "zone": "nord"}), "Les zones peuvent être un itérable quelconque.")
        self.assertTrue(regle({"poids": 1, "zone": "gare"}), "Avec des zones fournies par un générateur, chaque appel doit encore reconnaître toutes les zones.")

    def test_aucune_regle(self):
        """Sans règle, tout est accepté."""
        self.assertTrue(toutes_ces_regles()({"poids": 999, "zone": "lune"}), "Sans règle, le colis est accepté.")

    def test_refus_vide_et_combine(self):
        """Une règle combinée s'utilise comme les autres dans refus."""
        regles = {"leger": poids_max(5), "combo": toutes_ces_regles(poids_max(25), zones_desservies(["gare"]))}
        self.assertEqual(refus({"poids": 3, "zone": "gare"}, regles), [], "Un colis accepté partout n'a aucun refus.")
        self.assertEqual(refus({"poids": 20, "zone": "port"}, regles), ["leger", "combo"], "Les refus suivent l'ordre du dict.")
