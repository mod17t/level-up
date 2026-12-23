import random
import unittest
from collections import Counter

from controle import echantillon, melanger


class TestControle(unittest.TestCase):
    def test_taille_de_l_echantillon(self):
        """Trois colis tirés parmi cent, tous différents et pris dans le flux."""
        choisis = echantillon((f"colis-{n}" for n in range(100)), 3, random.Random(1))
        self.assertEqual(len(choisis), 3)
        self.assertEqual(len(set(choisis)), 3)
        self.assertTrue(all(c.startswith("colis-") for c in choisis))

    def test_flux_trop_court(self):
        """Un flux de deux colis pour un échantillon de cinq : les deux colis."""
        self.assertEqual(sorted(echantillon(iter(["b", "a"]), 5, random.Random(2))), ["a", "b"])

    def test_melange(self):
        """Un mélange garde les éléments et ne touche pas à la liste reçue."""
        quais = list(range(10))
        ordre = melanger(quais, random.Random(3))
        self.assertEqual(sorted(ordre), quais)
        self.assertEqual(quais, list(range(10)))

    def test_echantillon_equitable(self):
        """Dix mille échantillons de deux colis parmi huit : chaque colis sort environ 2500 fois."""
        rng = random.Random(1564)
        compte = Counter()
        for _ in range(10_000):
            compte.update(echantillon(iter(range(8)), 2, rng))
        for colis in range(8):
            self.assertLess(abs(compte[colis] - 2500), 260, compte)
