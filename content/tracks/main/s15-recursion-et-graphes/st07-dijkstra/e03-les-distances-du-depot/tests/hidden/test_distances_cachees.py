import unittest

from distances import dans_un_rayon, itineraire, plus_proche


class TestDistancesCachees(unittest.TestCase):
    def test_vers_soi(self):
        """Du dépôt au dépôt : 0 mètre."""
        self.assertEqual(itineraire({"d": [("a", 5)], "a": [("d", 5)]}, "d", "d"), (0, ["d"]))

    def test_plus_d_etapes_mais_plus_court(self):
        """Le détour en cinq tronçons est plus court que le direct."""
        g = {"a": [("z", 100), ("b", 10)], "b": [("c", 10)], "c": [("d", 10)], "d": [("e", 10)], "e": [("z", 10)], "z": []}
        self.assertEqual(itineraire(g, "a", "z"), (50, ["a", "b", "c", "d", "e", "z"]))

    def test_amelioration_tardive(self):
        """Une meilleure route vers un carrefour découverte après une première."""
        g = {"a": [("b", 1), ("c", 10)], "b": [("c", 2)], "c": [("d", 1)], "d": []}
        self.assertEqual(itineraire(g, "a", "d"), (4, ["a", "b", "c", "d"]))

    def test_plus_proche_egalite_et_absentes(self):
        """À égalité, l'ordre alphabétique ; une cible inaccessible ou inconnue est ignorée."""
        g = {"d": [("x", 5), ("m", 5)], "x": [], "m": [], "seul": []}
        self.assertEqual(plus_proche(g, "d", ["x", "m", "seul", "ailleurs"]), ("m", 5))
        self.assertIsNone(plus_proche(g, "d", ["seul"]))

    def test_plus_proche_le_depart_lui_meme(self):
        """Le départ est une cible : 0 mètre."""
        self.assertEqual(plus_proche({"d": [("a", 3)], "a": []}, "d", ["a", "d"]), ("d", 0))

    def test_rayon_borne_incluse(self):
        """Pile à la distance du rayon : inclus."""
        g = {"d": [("a", 30), ("b", 31)], "a": [], "b": []}
        self.assertEqual(dans_un_rayon(g, "d", 30), ["a", "d"])

    def test_grand_reseau(self):
        """Une grille de 50 × 50 carrefours, tronçons de longueurs variées."""
        g = {}
        for l in range(50):
            for c in range(50):
                g[(l, c)] = []
                for dl, dc in ((1, 0), (0, 1), (-1, 0), (0, -1)):
                    if 0 <= l + dl < 50 and 0 <= c + dc < 50:
                        g[(l, c)].append(((l + dl, c + dc), 10 if dl else 7))
        metres, chemin = itineraire(g, (0, 0), (49, 49))
        self.assertEqual(metres, 49 * 10 + 49 * 7)
        self.assertEqual(len(chemin), 99)

    def test_carrefour_ameliore_mille_fois(self):
        """Un carrefour central amélioré des milliers de fois, et relié à des milliers de voisins."""
        k = 5000
        g = {"depot": [(f"v{i}", i) for i in range(1, k + 1)], "centre": [], "fin": []}
        for i in range(1, k + 1):
            g[f"v{i}"] = [("centre", 3 * (k - i))]
            g["centre"].append((f"f{i}", 1))
            g[f"f{i}"] = []
        g["centre"].append(("fin", 4 * k))
        metres, chemin = itineraire(g, "depot", "fin")
        self.assertEqual(metres, 5 * k, "la longueur de l'itinéraire est fausse")
        self.assertEqual(chemin, ["depot", f"v{k}", "centre", "fin"], "l'itinéraire n'est pas le plus court")
