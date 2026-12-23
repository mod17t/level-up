import unittest

from zones import chemin_vers, profondeur, zones_vides


def z(nom, colis=(), *sous):
    return {"nom": nom, "colis": list(colis), "sous_zones": list(sous)}


class TestZonesCachees(unittest.TestCase):
    def test_profondeur_desequilibree(self):
        """La branche la plus profonde compte, même si ce n'est pas la première."""
        arbre = z("a", [], z("b"), z("c", [], z("d", [], z("e"))), z("f"))
        self.assertEqual(profondeur(arbre), 4)

    def test_chaine_de_vingt(self):
        """Une chaîne de vingt niveaux."""
        zone = z("n20")
        for i in range(19, 0, -1):
            zone = z(f"n{i}", [1.0], zone)
        self.assertEqual(profondeur(zone), 20)
        self.assertEqual(chemin_vers(zone, "n20"), [f"n{i}" for i in range(1, 21)])
        self.assertEqual(zones_vides(zone), ["n20"])

    def test_premier_homonyme(self):
        """Deux zones de même nom : la première rencontrée de haut en bas."""
        arbre = z("ville", [], z("nord", [], z("x", [], z("gare"))), z("gare"))
        self.assertEqual(chemin_vers(arbre, "gare"), ["ville", "nord", "x", "gare"])

    def test_colis_profond(self):
        """Un colis tout en bas rend non vides tous les niveaux au-dessus."""
        arbre = z("a", [], z("b", [], z("c", [], z("d", [0.5]))), z("e"))
        self.assertEqual(zones_vides(arbre), ["e"])

    def test_tout_vide(self):
        """Une arborescence sans colis : toutes les zones."""
        arbre = z("a", [], z("b", [], z("c")), z("d"))
        self.assertEqual(zones_vides(arbre), ["a", "b", "c", "d"])

    def test_entree_intacte(self):
        """L'arborescence reçue n'est pas modifiée."""
        arbre = z("a", [1.0], z("b"), z("c", [], z("d")))
        avant = repr(arbre)
        profondeur(arbre), chemin_vers(arbre, "d"), zones_vides(arbre)
        self.assertEqual(repr(arbre), avant)
