import unittest

from sens_unique import pieges, trouver_boucle


def enfilade(n):
    noms = [f"c{i:05d}" for i in range(n)]
    return noms, {a: [b] for a, b in zip(noms, noms[1:])}


class TestSensUniqueCache(unittest.TestCase):
    def assertBoucle(self, rues, boucle):
        self.assertIsNotNone(boucle, "Le réseau a une boucle : None ne convient pas.")
        self.assertEqual(boucle[0], boucle[-1], "La boucle revient à son premier carrefour.")
        self.assertEqual(len(set(boucle[:-1])), len(boucle) - 1, "Aucun carrefour répété à l'intérieur de la boucle.")
        for a, b in zip(boucle, boucle[1:]):
            self.assertIn(b, rues.get(a, []), "Chaque carrefour de la boucle mène directement au suivant.")

    def test_rue_qui_revient_sur_elle_meme(self):
        """Un rond-point : a → a."""
        self.assertEqual(trouver_boucle({"a": ["a"]}), ["a", "a"])

    def test_aller_retour(self):
        """Deux rues opposées forment une boucle."""
        rues = {"a": ["b"], "b": ["a"]}
        self.assertBoucle(rues, trouver_boucle(rues))

    def test_boucle_hors_du_premier_secteur(self):
        """La boucle est dans une partie qu'on n'atteint pas depuis le premier carrefour."""
        rues = {"a": ["b"], "b": [], "x": ["y"], "y": ["z"], "z": ["x"]}
        self.assertBoucle(rues, trouver_boucle(rues))

    def test_diamants_sans_boucle(self):
        """Beaucoup de chemins convergents, aucune boucle."""
        rues = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": ["e", "f"], "e": ["g"], "f": ["g"], "g": []}
        self.assertIsNone(trouver_boucle(rues))

    def test_destination_sans_cle(self):
        """Un carrefour qui n'apparaît que comme destination."""
        self.assertIsNone(trouver_boucle({"a": ["b"]}))
        self.assertEqual(pieges({"a": ["b"]}, "a"), ["b"])

    def test_longue_enfilade(self):
        """10 000 carrefours en enfilade, puis une boucle au bout."""
        noms, rues = enfilade(10000)
        self.assertIsNone(trouver_boucle(rues))
        rues[noms[-1]] = [noms[-3]]
        boucle = trouver_boucle(rues)
        self.assertBoucle(rues, boucle)
        self.assertEqual(len(boucle), 4)

    def test_pieges_longue_enfilade(self):
        """Le long d'une enfilade sans retour, tout est piège."""
        noms, rues = enfilade(10000)
        self.assertEqual(len(pieges(rues, noms[0])), 9999)

    def test_aucun_piege(self):
        """Tout ce qu'on atteint permet de revenir."""
        rues = {"d": ["a"], "a": ["b"], "b": ["d", "a"]}
        self.assertEqual(pieges(rues, "d"), [])

    def test_entrees_intactes(self):
        """Le réseau reçu n'est pas modifié."""
        rues = {"a": ["b"], "b": ["c"], "c": ["a"]}
        avant = repr(rues)
        trouver_boucle(rues), pieges(rues, "a")
        self.assertEqual(repr(rues), avant)
