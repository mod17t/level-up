import random
import unittest

from entrepot import pas_jusqu_au_quai


class TestEntrepotCache(unittest.TestCase):
    def test_le_plus_proche_de_plusieurs(self):
        """Deux quais : le plus proche en pas, pas à vol d'oiseau."""
        plan = [
            "Q#....",
            ".#.##.",
            ".#R#Q.",
            "...#..",
        ]
        self.assertEqual(pas_jusqu_au_quai(plan), 6)

    def test_bords_du_plan(self):
        """Le robot dans un coin ne sort pas du plan."""
        self.assertEqual(pas_jusqu_au_quai(["...", "...", "..R"]), -1)
        self.assertEqual(pas_jusqu_au_quai(["Q..", "...", "..R"]), 4)

    def test_serpentin(self):
        """Un couloir en serpentin de 299 × 300 cases : le chemin passe par toutes les lignes."""
        hauteur, largeur = 299, 300
        plan = []
        for l in range(hauteur):
            if l % 2 == 0:
                plan.append("." * largeur)
            elif l % 4 == 1:
                plan.append("#" * (largeur - 1) + ".")     # passage à droite
            else:
                plan.append("." + "#" * (largeur - 1))     # passage à gauche
        plan[0] = "R" + plan[0][1:]
        plan[-1] = "Q" + plan[-1][1:]
        # 150 lignes parcourues d'un bout à l'autre (299 pas), 149 passages de deux pas.
        self.assertEqual(pas_jusqu_au_quai(plan), 150 * 299 + 149 * 2)

    def test_grand_entrepot_ouvert(self):
        """300 × 300 cases libres, un quai dans le coin opposé."""
        n = 300
        plan = ["." * n for _ in range(n)]
        plan[0] = "R" + "." * (n - 1)
        plan[-1] = "." * (n - 1) + "Q"
        self.assertEqual(pas_jusqu_au_quai(plan), 2 * (n - 1))

    def test_grand_entrepot_sans_issue(self):
        """300 × 300 cases, quai muré : tout l'entrepôt est exploré une seule fois."""
        rng = random.Random(8)
        n = 300
        plan = ["".join("#" if rng.random() < 0.2 else "." for _ in range(n)) for _ in range(n)]
        plan[0] = "R" + plan[0][1:]
        plan[-2] = plan[-2][:-1] + "#"
        plan[-1] = plan[-1][:-2] + "#Q"
        self.assertEqual(pas_jusqu_au_quai(plan), -1)


if __name__ == "__main__":
    unittest.main()
