import unittest

from carrefours import a_distance, chemin, injoignables


def grille(n):
    """Un quartier de n × n carrefours « l-c », reliés à leurs voisins."""
    g = {}
    for l in range(n):
        for c in range(n):
            g[f"{l}-{c}"] = [f"{l + dl}-{c + dc}" for dl, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)) if 0 <= l + dl < n and 0 <= c + dc < n]
    return g


class TestCarrefoursCaches(unittest.TestCase):
    def test_chemin_vers_soi(self):
        """Le départ est l'arrivée : un chemin d'un seul carrefour."""
        self.assertEqual(chemin({"a": ["b"], "b": ["a"]}, "a", "a"), ["a"])

    def test_chemin_le_plus_court_pas_le_premier_explore(self):
        """Un détour long en premier dans la liste ne gagne pas."""
        reseau = {"a": ["x", "b"], "x": ["a", "y"], "y": ["x", "z"], "z": ["y", "c"], "b": ["a", "c"], "c": ["b", "z"]}
        self.assertEqual(chemin(reseau, "a", "c"), ["a", "b", "c"])

    def test_egalite_ordre_des_voisins(self):
        """À longueur égale, le chemin par le premier voisin de la liste."""
        reseau = {"a": ["m", "n"], "m": ["a", "z"], "n": ["a", "z"], "z": ["n", "m"]}
        self.assertEqual(chemin(reseau, "a", "z"), ["a", "m", "z"])

    def test_a_distance_zero_et_trop_loin(self):
        """À zéro étape, le départ seul ; trop loin, personne."""
        reseau = {"a": ["b"], "b": ["a"]}
        self.assertEqual(a_distance(reseau, "a", 0), ["a"])
        self.assertEqual(a_distance(reseau, "a", 5), [])

    def test_grand_quartier(self):
        """Un quartier de 60 × 60 carrefours."""
        g = grille(60)
        self.assertEqual(len(chemin(g, "0-0", "59-59")), 119)
        self.assertEqual(len(a_distance(g, "0-0", 59)), 60)
        self.assertEqual(injoignables(g, "30-30"), [])

    def test_tout_relie(self):
        """Un réseau entièrement relié : personne d'injoignable."""
        self.assertEqual(injoignables({"a": ["b"], "b": ["a", "c"], "c": ["b"]}, "c"), [])
