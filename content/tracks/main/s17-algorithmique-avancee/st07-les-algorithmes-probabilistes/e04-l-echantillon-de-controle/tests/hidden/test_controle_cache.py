import itertools
import random
import unittest
from collections import Counter

from controle import echantillon, melanger


class FluxUnique:
    """Un flux qui refuse d'être parcouru deux fois."""

    def __init__(self, n):
        self.n = n
        self.lu = False

    def __iter__(self):
        if self.lu:
            raise RuntimeError("le flux a déjà été lu")
        self.lu = True
        return iter(range(self.n))


class Suivi:
    """Un colis qui sait combien de ses semblables sont encore en mémoire."""

    vivants = 0

    def __init__(self):
        Suivi.vivants += 1

    def __del__(self):
        Suivi.vivants -= 1


class TestControleCache(unittest.TestCase):
    def test_memoire_bornee(self):
        """Pendant la lecture du flux, seuls quelques colis restent en mémoire."""
        pic = 0

        def flux():
            nonlocal pic
            for _ in range(3000):
                pic = max(pic, Suivi.vivants)
                yield Suivi()

        self.assertEqual(len(echantillon(flux(), 5, random.Random(3))), 5)
        self.assertLess(pic, 50, "L'échantillon ne doit pas garder tout le flux en mémoire.")

    def test_k_negatif(self):
        """Une taille négative est refusée."""
        with self.assertRaises(ValueError):
            echantillon(iter([1, 2]), -1, random.Random(0))

    def test_k_nul_et_flux_vide(self):
        """Échantillon vide, flux vide."""
        self.assertEqual(echantillon(iter([1, 2, 3]), 0, random.Random(0)), [])
        self.assertEqual(echantillon(iter([]), 3, random.Random(0)), [])
        self.assertEqual(melanger([], random.Random(0)), [])

    def test_une_seule_lecture(self):
        """Le flux n'est parcouru qu'une fois."""
        flux = FluxUnique(50)
        self.assertEqual(len(echantillon(flux, 4, random.Random(5))), 4)

    def test_reproductible(self):
        """Même graine, mêmes tirages ; graines différentes, tirages qui varient."""
        a = echantillon(iter(range(1000)), 5, random.Random(7))
        b = echantillon(iter(range(1000)), 5, random.Random(7))
        self.assertEqual(a, b)
        self.assertEqual(melanger(list(range(20)), random.Random(8)), melanger(list(range(20)), random.Random(8)))
        resultats = {tuple(melanger(list(range(20)), random.Random(g))) for g in range(10)}
        self.assertGreater(len(resultats), 5)

    def test_doublons(self):
        """Des éléments égaux restent tous présents dans le mélange."""
        self.assertEqual(sorted(melanger(["a", "b", "a", "a"], random.Random(9))), ["a", "a", "a", "b"])

    def test_dernier_colis(self):
        """Le dernier colis d'un flux de deux cents a autant de chances que les autres."""
        rng = random.Random(15641)
        sorties = sum(199 in echantillon(iter(range(200)), 10, rng) for _ in range(400))
        self.assertLess(abs(sorties - 20), 18)

    def test_melange_equitable(self):
        """Vingt-quatre mille mélanges de trois quais : chacun des six ordres sort environ 4000 fois."""
        rng = random.Random(15642)
        compte = Counter(tuple(melanger([0, 1, 2], rng)) for _ in range(24_000))
        self.assertEqual(set(compte), set(itertools.permutations([0, 1, 2])))
        for ordre in compte:
            self.assertLess(abs(compte[ordre] - 4000), 290, compte)

    def test_echantillon_equitable_position(self):
        """Quatre mille échantillons de trois parmi six : chaque triplet sort environ deux cents fois."""
        rng = random.Random(15643)
        compte = Counter(frozenset(echantillon(iter(range(6)), 3, rng)) for _ in range(4000))
        self.assertEqual(len(compte), 20)
        for triplet in compte:
            self.assertLess(abs(compte[triplet] - 200), 75, compte)
