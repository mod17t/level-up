import unittest

from deploiement import a_redeployer, ordre_de_deploiement, vagues


class TestDeploiementCache(unittest.TestCase):
    def test_modules_seulement_dependances(self):
        """Un module cité seulement comme dépendance fait partie du déploiement."""
        deps = {"nav": ["gps", "moteurs"]}
        self.assertEqual(ordre_de_deploiement(deps), ["gps", "moteurs", "nav"])
        self.assertEqual(vagues(deps), [["gps", "moteurs"], ["nav"]])
        self.assertEqual(a_redeployer(deps, "gps"), ["nav"])

    def test_le_plus_petit_pret_pas_le_plus_petit_tout_court(self):
        """L'ordre alphabétique départage seulement les modules prêts."""
        deps = {"a": ["z"], "z": [], "m": []}
        self.assertEqual(ordre_de_deploiement(deps), ["m", "z", "a"])

    def test_vagues_et_chaine_la_plus_longue(self):
        """Une vague attend toutes les dépendances, même dans des vagues différentes."""
        deps = {"e": ["c", "d"], "d": ["b"], "c": ["a", "b"], "b": [], "a": [], "f": ["a"], "g": ["e", "a"]}
        self.assertEqual(vagues(deps), [["a", "b"], ["c", "d", "f"], ["e"], ["g"]])

    def test_dependance_a_soi_meme(self):
        """Un module qui dépend de lui-même est bloqué."""
        with self.assertRaises(ValueError) as erreur:
            vagues({"a": ["a"], "b": []})
        self.assertEqual(str(erreur.exception), "modules bloqués : a")

    def test_cycle_dans_a_redeployer(self):
        """Même message pour les trois fonctions."""
        with self.assertRaises(ValueError) as erreur:
            a_redeployer({"x": ["y"], "y": ["x"]}, "x")
        self.assertEqual(str(erreur.exception), "modules bloqués : x, y")

    def test_a_redeployer_inconnu_et_feuille(self):
        """Un module inconnu ou dont rien ne dépend : rien à redéployer."""
        deps = {"nav": ["gps"]}
        self.assertEqual(a_redeployer(deps, "radio"), [])
        self.assertEqual(a_redeployer(deps, "nav"), [])

    def test_a_redeployer_indirect_dans_l_ordre(self):
        """Les modules indirectement touchés, dans l'ordre de déploiement."""
        deps = {"b": ["a"], "c": ["b"], "d": ["a"], "e": ["c", "d"], "x": []}
        self.assertEqual(a_redeployer(deps, "a"), ["b", "c", "d", "e"])

    def test_dix_mille_modules(self):
        """Une chaîne de 10 000 modules."""
        noms = [f"m{i:05d}" for i in range(10000)]
        deps = {noms[i]: [noms[i - 1]] for i in range(1, 10000)}
        self.assertEqual(ordre_de_deploiement(deps), noms)
        self.assertEqual(len(vagues(deps)), 10000)
        self.assertEqual(len(a_redeployer(deps, noms[0])), 9999)

    def test_entrees_intactes(self):
        """Les dépendances reçues ne sont pas modifiées."""
        deps = {"nav": ["gps"], "plan": ["nav"]}
        avant = repr(deps)
        ordre_de_deploiement(deps), vagues(deps), a_redeployer(deps, "gps")
        self.assertEqual(repr(deps), avant)
