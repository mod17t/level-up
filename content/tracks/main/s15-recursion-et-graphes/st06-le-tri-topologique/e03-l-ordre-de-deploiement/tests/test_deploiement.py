import unittest

from deploiement import a_redeployer, ordre_de_deploiement, vagues

DEPENDANCES = {
    "planificateur": ["carte", "navigation"],
    "navigation": ["moteurs", "capteurs"],
    "moteurs": [],
    "carte": [],
    "capteurs": [],
}


class TestDeploiement(unittest.TestCase):
    def test_ordre(self):
        """Chaque module après ses dépendances, le plus petit prêt d'abord."""
        self.assertEqual(ordre_de_deploiement(DEPENDANCES), ["capteurs", "carte", "moteurs", "navigation", "planificateur"])

    def test_vagues(self):
        """Trois vagues."""
        self.assertEqual(vagues(DEPENDANCES), [["capteurs", "carte", "moteurs"], ["navigation"], ["planificateur"]])

    def test_a_redeployer(self):
        """Changer les moteurs oblige à redéployer la navigation et le planificateur."""
        self.assertEqual(a_redeployer(DEPENDANCES, "moteurs"), ["navigation", "planificateur"])

    def test_cycle(self):
        """Un cycle bloque ses modules et ceux qui en dépendent."""
        deps = {"x": ["y"], "y": ["x"], "z": ["x"], "w": []}
        with self.assertRaises(ValueError) as erreur:
            ordre_de_deploiement(deps)
        self.assertEqual(str(erreur.exception), "modules bloqués : x, y, z")
