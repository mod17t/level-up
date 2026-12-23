import random
import unittest

from batterie import capacite_minimale


def reference(n, rues, depart, arrivee):
    """Recherche exhaustive : la plus petite capacité qui relie les deux carrefours, essayée valeur par valeur."""
    for capacite in sorted({0} | {e for _, _, e in rues}):
        vus = {depart}
        pile = [depart]
        while pile:
            c = pile.pop()
            for a, b, e in rues:
                if e <= capacite:
                    for x, y in ((a, b), (b, a)):
                        if x == c and y not in vus:
                            vus.add(y)
                            pile.append(y)
        if arrivee in vus:
            return capacite
    return None


class TestBatterieCachee(unittest.TestCase):
    def test_sur_place(self):
        """Rester sur place ne demande rien."""
        self.assertEqual(capacite_minimale(3, [(0, 1, 8)], 1, 1), 0)

    def test_le_plus_court_n_est_pas_le_bon(self):
        """Un détour par des rues faciles vaut mieux qu'une seule rue difficile."""
        rues = [(0, 4, 50)] + [(i, i + 1, 3) for i in range(4)]
        self.assertEqual(capacite_minimale(5, rues, 0, 4), 3)

    def test_rues_multiples(self):
        """Entre deux carrefours, la rue la plus facile compte."""
        self.assertEqual(capacite_minimale(2, [(0, 1, 9), (1, 0, 2), (0, 1, 6)], 1, 0), 2)

    def test_comparaison(self):
        """Comparaison avec la recherche exhaustive sur des petits réseaux."""
        aleatoire = random.Random(4)
        for _ in range(60):
            n = aleatoire.randint(1, 7)
            rues = [(aleatoire.randrange(n), aleatoire.randrange(n), aleatoire.randint(0, 20)) for _ in range(aleatoire.randint(0, 10))]
            depart, arrivee = aleatoire.randrange(n), aleatoire.randrange(n)
            self.assertEqual(capacite_minimale(n, rues, depart, arrivee), reference(n, rues, depart, arrivee), f"{n} carrefours, rues {rues}, de {depart} à {arrivee}")

    def test_grand_reseau(self):
        """10 000 carrefours et 30 000 rues."""
        aleatoire = random.Random(9)
        n = 10_000
        rues = [(i, i + 1, 1_000) for i in range(n - 1)]
        rues += [(aleatoire.randrange(n), aleatoire.randrange(n), aleatoire.randint(1_001, 5_000)) for _ in range(20_000)]
        rues.append((0, n - 1, 999))
        self.assertEqual(capacite_minimale(n, rues, 0, n - 1), 999)
        self.assertEqual(capacite_minimale(n, rues, 1, n - 2), 1_000)


if __name__ == "__main__":
    unittest.main()
