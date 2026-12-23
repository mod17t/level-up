import random
import unittest

from bornes import Bornes


class TestBornesCachees(unittest.TestCase):
    def test_une_borne(self):
        """Une rangée d'une seule borne."""
        bornes = Bornes([6])
        self.assertEqual(bornes.minimum(0, 0), 6)
        bornes.modifier(0, 10)
        self.assertEqual(bornes.minimum(0, 0), 10)

    def test_tailles_impaires(self):
        """Toutes les plages de rangées de tailles 1 à 9, sans mise à jour."""
        rng = random.Random(1524)
        for n in range(1, 10):
            niveaux = [rng.randint(0, 50) for _ in range(n)]
            bornes = Bornes(niveaux)
            for g in range(n):
                for d in range(g, n):
                    self.assertEqual(bornes.minimum(g, d), min(niveaux[g:d + 1]), (niveaux, g, d))

    def test_mises_a_jour_aleatoires(self):
        """Des milliers de mises à jour, à la hausse comme à la baisse, comparées à une liste."""
        rng = random.Random(15240)
        for n in (2, 5, 11, 16, 23):
            niveaux = [rng.randint(0, 100) for _ in range(n)]
            bornes = Bornes(niveaux)
            for _ in range(500):
                b = rng.randrange(n)
                niveaux[b] = rng.randint(0, 100)
                bornes.modifier(b, niveaux[b])
                g = rng.randrange(n)
                d = rng.randint(g, n - 1)
                self.assertEqual(bornes.minimum(g, d), min(niveaux[g:d + 1]))
                self.assertEqual(bornes.niveau(b), niveaux[b])

    def test_grande_rangee(self):
        """Vingt mille bornes qui remontent une à une, de la plus basse à la plus haute."""
        n = 20_000
        bornes = Bornes(list(range(n)))
        for b in range(n - 1):
            bornes.modifier(b, n + b)
            self.assertEqual(bornes.minimum(0, n - 1), b + 1)
