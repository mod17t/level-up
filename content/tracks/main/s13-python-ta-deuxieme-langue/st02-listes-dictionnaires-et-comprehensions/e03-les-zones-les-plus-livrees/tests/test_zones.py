import unittest

from zones import zones_les_plus_livrees


def missions(*paires):
    return [{"zone": z, "statut": s} for z, s in paires]


class TestZones(unittest.TestCase):
    def test_classement(self):
        """Les zones les plus livrées d'abord."""
        lot = missions(("nord", "livre"), ("gare", "livre"), ("gare", "livre"), ("port", "livre"), ("gare", "livre"), ("nord", "livre"))
        self.assertEqual(zones_les_plus_livrees(lot, 2), ["gare", "nord"])

    def test_echecs_ignores(self):
        """Seules les livraisons réussies comptent."""
        lot = missions(("nord", "echec"), ("nord", "echec"), ("nord", "echec"), ("gare", "livre"))
        self.assertEqual(zones_les_plus_livrees(lot, 1), ["gare"])

    def test_egalites_alphabetiques(self):
        """À nombre égal, ordre alphabétique."""
        lot = missions(("port", "livre"), ("centre", "livre"), ("gare", "livre"))
        self.assertEqual(zones_les_plus_livrees(lot, 3), ["centre", "gare", "port"])

    def test_n_trop_grand(self):
        """n plus grand que le nombre de zones : toutes les zones."""
        self.assertEqual(zones_les_plus_livrees(missions(("gare", "livre")), 5), ["gare"])
