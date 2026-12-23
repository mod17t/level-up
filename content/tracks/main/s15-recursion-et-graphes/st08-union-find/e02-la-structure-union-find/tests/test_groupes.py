import unittest

from groupes import UnionFind, liaisons_redondantes

CARREFOURS = ["depot", "gare", "parc", "port", "quai"]


class TestGroupes(unittest.TestCase):
    def test_unir(self):
        """Une fusion renvoie True ; une liaison entre deux carrefours déjà reliés, False."""
        uf = UnionFind(CARREFOURS)
        self.assertTrue(uf.unir("depot", "gare"))
        self.assertTrue(uf.unir("parc", "depot"))
        self.assertFalse(uf.unir("gare", "parc"))

    def test_groupes_et_tailles(self):
        """Nombre de groupes et taille d'un groupe."""
        uf = UnionFind(CARREFOURS)
        uf.unir("depot", "gare")
        uf.unir("parc", "depot")
        self.assertEqual(uf.groupes, 3)
        self.assertEqual(uf.taille_du_groupe("gare"), 3)
        self.assertEqual(uf.taille_du_groupe("quai"), 1)

    def test_meme_groupe(self):
        """Gare et parc sont reliés par le dépôt ; le quai est seul."""
        uf = UnionFind(CARREFOURS)
        uf.unir("depot", "gare")
        uf.unir("parc", "depot")
        self.assertTrue(uf.meme_groupe("gare", "parc"))
        self.assertFalse(uf.meme_groupe("gare", "quai"))

    def test_redondantes(self):
        """La troisième liaison ferme un cycle."""
        liaisons = [("depot", "gare"), ("parc", "depot"), ("gare", "parc"), ("port", "quai")]
        self.assertEqual(liaisons_redondantes(CARREFOURS, liaisons), [("gare", "parc")])
