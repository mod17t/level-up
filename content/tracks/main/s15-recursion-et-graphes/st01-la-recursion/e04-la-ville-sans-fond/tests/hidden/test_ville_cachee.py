import unittest

from ville import chemin_vers, resume, zone_la_plus_profonde


def z(nom, colis=(), *sous):
    return {"nom": nom, "colis": list(colis), "sous_zones": list(sous)}


def chaine(prefixe, n, fond=None):
    zone = fond if fond is not None else z(f"{prefixe}{n}")
    for i in range(n - 1, 0, -1):
        zone = z(f"{prefixe}{i}", [0.5], zone)
    return zone


class TestVilleCachee(unittest.TestCase):
    def test_egalite_de_profondeur(self):
        """À profondeur égale, la première zone de haut en bas."""
        ville = z("ville", [], z("a", [], z("a1"), z("a2")), z("b", [], z("b1")))
        self.assertEqual(zone_la_plus_profonde(ville), "a1")

    def test_branche_profonde_en_dernier(self):
        """La branche la plus profonde est la dernière sous-zone."""
        ville = z("ville", [], z("x"), z("y"), chaine("p", 2500))
        self.assertEqual(zone_la_plus_profonde(ville), "p2500")
        self.assertEqual(resume(ville)["profondeur"], 2501)

    def test_tres_large(self):
        """Des milliers de sous-zones côte à côte."""
        ville = z("ville", [], *[z(f"i{k}", [1.0, 0.5]) for k in range(5000)])
        self.assertEqual(resume(ville), {"zones": 5001, "colis": 10000, "poids": 7500.0, "profondeur": 2})
        self.assertEqual(zone_la_plus_profonde(ville), "i0")
        self.assertEqual(chemin_vers(ville, "i4999"), ["ville", "i4999"])

    def test_premier_homonyme_dans_l_ordre(self):
        """Deux zones de même nom : la première de haut en bas, même si l'autre est moins profonde."""
        ville = z("ville", [], z("nord", [], z("x", [], z("gare"))), z("gare"))
        self.assertEqual(chemin_vers(ville, "gare"), ["ville", "nord", "x", "gare"])

    def test_chemin_profond_dans_une_branche(self):
        """Le chemin ne garde que les zones de la branche qui mène à la cible."""
        ville = z("ville", [], z("leurre", [], z("l1")), chaine("p", 1500))
        chemin = chemin_vers(ville, "p1500")
        self.assertEqual(chemin[:3], ["ville", "p1", "p2"])
        self.assertEqual(len(chemin), 1501)

    def test_zone_seule(self):
        """Une zone sans sous-zone."""
        seule = z("seule", [3.0])
        self.assertEqual(resume(seule), {"zones": 1, "colis": 1, "poids": 3.0, "profondeur": 1})
        self.assertEqual(zone_la_plus_profonde(seule), "seule")
        self.assertEqual(chemin_vers(seule, "seule"), ["seule"])

    def test_entree_intacte(self):
        """L'arborescence reçue n'est pas modifiée."""
        ville = z("ville", [1.0], z("a", [], z("b")), z("c"))
        avant = repr(ville)
        resume(ville), zone_la_plus_profonde(ville), chemin_vers(ville, "b")
        self.assertEqual(repr(ville), avant)
