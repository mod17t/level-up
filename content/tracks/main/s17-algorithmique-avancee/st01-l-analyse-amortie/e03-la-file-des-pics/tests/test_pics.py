import unittest

from pics import FileMax, pics_glissants


class TestFileMax(unittest.TestCase):
    def test_ordre_d_arrivee(self):
        """Les valeurs sortent dans leur ordre d'arrivée."""
        file = FileMax()
        for v in [5, 1, 4]:
            file.enfiler(v)
        self.assertEqual(file.defiler(), 5)
        file.enfiler(2)
        self.assertEqual([file.defiler() for _ in range(3)], [1, 4, 2])
        self.assertEqual(len(file), 0)

    def test_maximum_qui_change(self):
        """Le maximum suit les entrées et les sorties."""
        file = FileMax()
        file.enfiler(3)
        file.enfiler(7)
        file.enfiler(2)
        self.assertEqual(file.maximum(), 7)
        file.defiler()
        file.defiler()
        self.assertEqual(file.maximum(), 2)
        file.enfiler(5)
        self.assertEqual(file.maximum(), 5)

    def test_file_vide(self):
        """Défiler ou lire le maximum d'une file vide lève IndexError."""
        file = FileMax()
        with self.assertRaises(IndexError):
            file.defiler()
        with self.assertRaises(IndexError):
            file.maximum()


class TestPicsGlissants(unittest.TestCase):
    def test_petite_journee(self):
        """Fenêtres de trois relevés."""
        self.assertEqual(pics_glissants([1, 3, -1, -3, 5, 3, 6, 7], 3), [3, 3, 5, 5, 6, 7])

    def test_fenetre_trop_grande(self):
        """Une fenêtre plus longue que la journée ne donne aucun pic."""
        self.assertEqual(pics_glissants([4, 2], 3), [])

    def test_longue_journee(self):
        """Trente mille relevés décroissants, fenêtre de quinze mille."""
        charges = list(range(30_000, 0, -1))
        pics = pics_glissants(charges, 15_000)
        self.assertEqual(len(pics), 15_001)
        self.assertEqual((pics[0], pics[-1]), (30_000, 15_000))
