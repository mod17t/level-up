import random
import unittest

from classement import Classement


class TestClassementCache(unittest.TestCase):
    def test_comparaison_au_fil_de_l_eau(self):
        """Après chaque envoi, le classement est celui d'un tri complet."""
        rng = random.Random(7)
        for k in (1, 2, 5):
            c = Classement(k)
            recus = []
            for _ in range(200):
                p = rng.randint(-20, 20)
                c.ajouter(p)
                recus.append(p)
                self.assertEqual(c.top(), sorted(recus, reverse=True)[:k])

    def test_top_ne_modifie_pas(self):
        """Modifier la liste renvoyée ne touche pas au classement."""
        c = Classement(2)
        c.ajouter(3)
        c.ajouter(8)
        c.top().append(100)
        self.assertEqual(c.top(), [8, 3])

    def test_deux_classements_independants(self):
        """Deux écrans ne partagent rien."""
        a, b = Classement(1), Classement(1)
        a.ajouter(5)
        self.assertEqual(b.top(), [])

    def test_journee_chargee(self):
        """100 000 envois, un rafraîchissement après chacun."""
        rng = random.Random(70)
        c = Classement(10)
        dernier = None
        for _ in range(100_000):
            c.ajouter(rng.randint(0, 10**9))
            dernier = c.top()
        self.assertEqual(len(dernier), 10)
        self.assertEqual(dernier, sorted(dernier, reverse=True))
        self.assertGreater(dernier[-1], 10**9 - 10**6)


if __name__ == "__main__":
    unittest.main()
