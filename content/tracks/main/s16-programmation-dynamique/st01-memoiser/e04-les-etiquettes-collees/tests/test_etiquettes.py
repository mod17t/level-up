import unittest

from etiquettes import lecture_la_plus_courte, lectures

CODES = ["GA", "GAR", "RE", "E", "PAR", "C", "PARC", "ARC", "EP", "A", "R"]


class TestEtiquettes(unittest.TestCase):
    def test_nombre_de_lectures(self):
        """GARE se lit de trois façons : GA RE, GA R E, GAR E."""
        self.assertEqual(lectures("GARE", CODES), 3)
        self.assertEqual(lectures("GAREPARC", CODES), 10)

    def test_lecture_la_plus_courte(self):
        """Le moins de codes possible ; à égalité, la plus petite liste."""
        self.assertEqual(lecture_la_plus_courte("GARE", CODES), ["GA", "RE"])
        self.assertEqual(lecture_la_plus_courte("PARCGARE", CODES), ["PARC", "GA", "RE"])

    def test_illisible(self):
        """Un caractère qui n'appartient à aucun code : aucune lecture."""
        self.assertEqual(lectures("GAREX", CODES), 0)
        self.assertIsNone(lecture_la_plus_courte("GAREX", CODES))

    def test_longue_etiquette(self):
        """22 caractères et quatre codes qui se chevauchent : plus d'un million de lectures."""
        codes = ["a", "aa", "aaa", "aaaa"]
        self.assertEqual(lectures("a" * 22, codes), 1055026)
        self.assertEqual(lecture_la_plus_courte("a" * 22, codes), ["aa", "aaaa", "aaaa", "aaaa", "aaaa", "aaaa"])
