import unittest

from etiquettes import lecture_la_plus_courte, lectures


class TestEtiquettesCachees(unittest.TestCase):
    def test_etiquette_vide(self):
        """Une étiquette vide se lit d'une seule façon : aucun code."""
        self.assertEqual(lectures("", ["A"]), 1)
        self.assertEqual(lecture_la_plus_courte("", ["A"]), [])

    def test_egalite_de_longueur(self):
        """Deux lectures en deux codes : la plus petite liste l'emporte."""
        self.assertEqual(lectures("ABC", ["AB", "A", "BC", "C", "B"]), 3)
        self.assertEqual(lecture_la_plus_courte("ABC", ["AB", "A", "BC", "C", "B"]), ["A", "BC"])

    def test_codes_imbriques(self):
        """Des codes qui commencent par d'autres codes."""
        codes = ["N1", "N12", "2S", "12", "S3", "1", "2", "S", "3", "N"]
        self.assertEqual(lectures("N12S3N1", codes), 20)
        self.assertEqual(lecture_la_plus_courte("N12S3N1", codes), ["N12", "S3", "N1"])

    def test_fin_illisible_sur_longue_etiquette(self):
        """21 caractères lisibles de mille façons, puis un dernier qui ne l'est pas."""
        codes = ["a", "aa", "aaa", "aaaa"]
        self.assertEqual(lectures("a" * 21 + "b", codes), 0)
        self.assertIsNone(lecture_la_plus_courte("a" * 21 + "b", codes))

    def test_tous_les_codes(self):
        """Tous les codes de 1 à 22 caractères : plus de deux millions de lectures."""
        codes = ["a" * k for k in range(1, 23)]
        self.assertEqual(lectures("a" * 22, codes), 2097152)
        self.assertEqual(lecture_la_plus_courte("a" * 22, codes), ["a" * 22])

    def test_codes_intacts(self):
        """La liste de codes reçue n'est pas modifiée."""
        codes = ["GA", "RE", "GAR", "E"]
        lectures("GARE", codes)
        lecture_la_plus_courte("GARE", codes)
        self.assertEqual(codes, ["GA", "RE", "GAR", "E"])
