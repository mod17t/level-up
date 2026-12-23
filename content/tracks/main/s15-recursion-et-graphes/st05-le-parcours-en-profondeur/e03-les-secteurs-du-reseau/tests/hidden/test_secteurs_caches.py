import unittest

from secteurs import secteurs, sont_relies, trottoirs_a_construire


def enfilade(prefixe, n):
    noms = [f"{prefixe}{i:05d}" for i in range(n)]
    g = {nom: [] for nom in noms}
    for a, b in zip(noms, noms[1:]):
        g[a].append(b)
        g[b].append(a)
    return g


class TestSecteursCaches(unittest.TestCase):
    def test_tout_relie(self):
        """Un seul secteur : aucun trottoir à construire."""
        g = {"a": ["b"], "b": ["a", "c"], "c": ["b"]}
        self.assertEqual(secteurs(g), [["a", "b", "c"]])
        self.assertEqual(trottoirs_a_construire(g), 0)

    def test_reseau_vide(self):
        """Un réseau vide : aucun secteur, aucun trottoir."""
        self.assertEqual(secteurs({}), [])
        self.assertEqual(trottoirs_a_construire({}), 0)

    def test_relie_a_soi(self):
        """Un carrefour isolé est relié à lui-même."""
        self.assertTrue(sont_relies({"quai": []}, "quai", "quai"))

    def test_ordre_des_secteurs(self):
        """Les secteurs par ordre de leur premier carrefour, quel que soit l'ordre du dict."""
        g = {"z": ["y"], "y": ["z"], "m": [], "a": ["k"], "k": ["a"]}
        self.assertEqual(secteurs(g), [["a", "k"], ["m"], ["y", "z"]])

    def test_longues_enfilades(self):
        """Deux enfilades de 10 000 carrefours."""
        g = enfilade("n", 10000)
        g.update(enfilade("s", 10000))
        resultat = secteurs(g)
        self.assertEqual([len(s) for s in resultat], [10000, 10000])
        self.assertTrue(sont_relies(g, "n00000", "n09999"))
        self.assertFalse(sont_relies(g, "n00000", "s00000"))
        self.assertEqual(trottoirs_a_construire(g), 1)
