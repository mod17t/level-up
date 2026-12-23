import random
import unittest

from desordre import desordre, soiree_la_plus_desordonnee


def naif(v):
    return sum(1 for i in range(len(v)) for j in range(i + 1, len(v)) if v[i] > v[j])


class TestDesordreCache(unittest.TestCase):
    def test_codes_egaux(self):
        """Des codes égaux ne forment pas de paire inversée."""
        self.assertEqual(desordre([4, 4, 4, 4]), 0)
        self.assertEqual(desordre([3, 1, 3, 1]), 3)

    def test_comparaison_avec_le_calcul_naif(self):
        """Des centaines de soirées tirées au hasard, comparées au double parcours."""
        rng = random.Random(1316)
        for _ in range(300):
            v = [rng.randint(-5, 5) for _ in range(rng.randint(0, 40))]
            self.assertEqual(desordre(v), naif(v), v)

    def test_liste_non_modifiee(self):
        """La liste reçue est intacte."""
        v = [5, 3, 8, 1, 1, 9]
        desordre(v)
        self.assertEqual(v, [5, 3, 8, 1, 1, 9])
        soirees = {"a": [2, 1], "b": [3, 2, 1]}
        soiree_la_plus_desordonnee(soirees)
        self.assertEqual(soirees, {"a": [2, 1], "b": [3, 2, 1]})

    def test_egalite_et_vide(self):
        """À égalité, le plus petit nom ; aucun soir : None."""
        self.assertEqual(soiree_la_plus_desordonnee({"zeta": [2, 1], "alpha": [1, 0], "mu": [1]}), "alpha")
        self.assertEqual(soiree_la_plus_desordonnee({"seul": []}), "seul")
        self.assertIsNone(soiree_la_plus_desordonnee({}))

    def test_grande_soiree(self):
        """30 000 colis : un calcul quadratique ne tient pas dans le temps imparti."""
        rng = random.Random(15)
        v = [rng.randint(0, 10**6) for _ in range(30_000)]
        # Valeur obtenue par une méthode indépendante de la fusion (un arbre de Fenwick sur les rangs).
        self.assertEqual(desordre(v), 225_688_496)
        self.assertEqual(desordre(list(range(30_000, 0, -1))), 30_000 * 29_999 // 2)


if __name__ == "__main__":
    unittest.main()
