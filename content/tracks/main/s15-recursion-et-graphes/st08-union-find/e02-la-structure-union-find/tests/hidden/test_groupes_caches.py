import unittest

from groupes import UnionFind, liaisons_redondantes


class TestGroupesCaches(unittest.TestCase):
    def test_petit_sous_le_grand(self):
        """Le groupe le plus petit passe sous la racine du plus grand, quel que soit l'ordre des arguments."""
        uf = UnionFind("abcde")
        uf.unir("a", "b")
        uf.unir("a", "c")
        uf.unir("d", "a")
        self.assertEqual(uf.trouver("d"), uf.trouver("a"))
        self.assertEqual(uf.parent["d"], uf.trouver("b"))

    def test_compression(self):
        """Après une recherche, le chemin pointe directement vers la racine."""
        uf = UnionFind("abcd")
        uf.parent.update({"d": "c", "c": "b", "b": "a"})
        self.assertEqual(uf.trouver("d"), "a")
        self.assertEqual([uf.parent[x] for x in "bcd"], ["a", "a", "a"])

    def test_union_avec_soi(self):
        """Unir un carrefour avec lui-même ne change rien."""
        uf = UnionFind("ab")
        self.assertFalse(uf.unir("a", "a"))
        self.assertEqual(uf.groupes, 2)

    def test_tailles_cumulees(self):
        """La taille d'un groupe cumule celles des groupes fusionnés."""
        uf = UnionFind(range(10))
        for a, b in [(0, 1), (2, 3), (1, 3), (4, 5), (5, 6), (0, 6)]:
            uf.unir(a, b)
        self.assertEqual(uf.taille_du_groupe(3), 7)
        self.assertEqual(uf.groupes, 4)

    def test_redondantes_dans_l_ordre(self):
        """Plusieurs liaisons redondantes, dans l'ordre de la liste."""
        liaisons = [("a", "b"), ("b", "c"), ("c", "a"), ("a", "c"), ("d", "e"), ("e", "d")]
        self.assertEqual(liaisons_redondantes("abcde", liaisons), [("c", "a"), ("a", "c"), ("e", "d")])

    def test_quarante_mille(self):
        """40 000 carrefours réunis en une longue chaîne, dans un sens puis dans l'autre, puis 40 000 questions."""
        n = 40000
        for sens in ("croissant", "decroissant"):
            with self.subTest(sens=sens):
                uf = UnionFind(range(n))
                for i in range(n - 1):
                    if sens == "croissant":
                        uf.unir(i, i + 1)
                    else:
                        uf.unir(i + 1, i)
                self.assertEqual(uf.groupes, 1)
                self.assertTrue(all(uf.meme_groupe(0, i) for i in range(n)))
                self.assertEqual(uf.taille_du_groupe(n // 2), n)
