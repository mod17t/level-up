import unittest

from ordres import ordres


class TestOrdres(unittest.TestCase):
    def test_trois_arrets(self):
        """Les six ordres de trois arrêts, dans l'ordre du backtracking."""
        self.assertEqual(
            ordres(["A", "B", "C"]),
            [["A", "B", "C"], ["A", "C", "B"], ["B", "A", "C"], ["B", "C", "A"], ["C", "A", "B"], ["C", "B", "A"]],
        )

    def test_quatre_arrets(self):
        """Quatre arrêts : 24 ordres, tous différents."""
        resultat = ordres(["gare", "port", "parc", "nord"])
        self.assertEqual(len(resultat), 24)
        self.assertEqual(len({tuple(o) for o in resultat}), 24)

    def test_cas_limites(self):
        """Aucun arrêt : un seul ordre, vide ; un arrêt : un ordre."""
        self.assertEqual(ordres([]), [[]])
        self.assertEqual(ordres(["A"]), [["A"]])

    def test_entree_intacte(self):
        """La liste reçue n'est pas modifiée."""
        arrets = ["A", "B", "C"]
        ordres(arrets)
        self.assertEqual(arrets, ["A", "B", "C"])
