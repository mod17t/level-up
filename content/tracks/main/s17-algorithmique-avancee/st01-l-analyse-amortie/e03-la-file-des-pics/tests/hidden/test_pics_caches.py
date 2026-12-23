import random
import unittest

from pics import FileMax, pics_glissants


def reference(charges, k):
    return [max(charges[i:i + k]) for i in range(len(charges) - k + 1)]


class TestPicsCaches(unittest.TestCase):
    def test_fenetre_d_un_releve(self):
        """Une fenêtre d'un relevé rend la journée telle quelle."""
        self.assertEqual(pics_glissants([4, -2, 9, 9], 1), [4, -2, 9, 9])

    def test_fenetre_invalide(self):
        """Une fenêtre vide ou négative lève ValueError."""
        with self.assertRaises(ValueError):
            pics_glissants([1, 2], 0)
        with self.assertRaises(ValueError):
            pics_glissants([1, 2], -3)

    def test_journee_vide(self):
        """Aucun relevé, aucun pic."""
        self.assertEqual(pics_glissants([], 2), [])

    def test_journee_non_modifiee(self):
        """La liste reçue reste intacte."""
        charges = [5, 3, 8, 1]
        pics_glissants(charges, 2)
        self.assertEqual(charges, [5, 3, 8, 1])

    def test_cas_aleatoires(self):
        """Mille journées courtes comparées au calcul direct."""
        rng = random.Random(15)
        for _ in range(1000):
            charges = [rng.randint(-5, 5) for _ in range(rng.randint(0, 12))]
            k = rng.randint(1, 13)
            self.assertEqual(pics_glissants(charges, k), reference(charges, k), (charges, k))

    def test_melange_d_operations(self):
        """Opérations mêlées comparées à une liste."""
        rng = random.Random(1513)
        file, modele = FileMax(), []
        for _ in range(3000):
            if modele and rng.random() < 0.45:
                self.assertEqual(file.defiler(), modele.pop(0))
            else:
                v = rng.randint(-100, 100)
                file.enfiler(v)
                modele.append(v)
            if modele:
                self.assertEqual(file.maximum(), max(modele))
            self.assertEqual(len(file), len(modele))

    def test_journee_croissante(self):
        """Trente mille relevés croissants, fenêtre de neuf mille."""
        pics = pics_glissants(list(range(30_000)), 9_000)
        self.assertEqual((len(pics), pics[0], pics[-1]), (21_001, 8_999, 29_999))

    def test_grande_file(self):
        """Vingt mille entrées puis vingt mille sorties, maximum lu à chaque fois."""
        file = FileMax()
        for v in range(20_000):
            file.enfiler(v % 977)
        total = 0
        while len(file):
            total += file.maximum()
            file.defiler()
        self.assertEqual(total, 19_282_180)
