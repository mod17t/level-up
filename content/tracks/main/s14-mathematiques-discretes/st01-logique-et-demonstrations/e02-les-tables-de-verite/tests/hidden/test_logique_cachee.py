import unittest

from logique import contre_exemple, equivalentes, implique, tautologie


class TestLogiqueCachee(unittest.TestCase):
    def test_contraposee_equivalente(self):
        """Une implication équivaut à sa contraposée."""
        self.assertTrue(equivalentes(lambda a, b: implique(a, b), lambda a, b: implique(not b, not a), 2))

    def test_de_morgan(self):
        """Les lois de De Morgan, sur trois variables."""
        self.assertTrue(equivalentes(lambda a, b, c: not (a and b and c), lambda a, b, c: (not a) or (not b) or (not c), 3))
        self.assertFalse(equivalentes(lambda a, b, c: not (a or b or c), lambda a, b, c: (not a) or (not b) or (not c), 3))

    def test_premiere_ligne_fausse(self):
        """Quand plusieurs lignes sont fausses, la première dans l'ordre de lignes."""
        self.assertEqual(contre_exemple(lambda a, b, c: a or c, 3), (False, False, False))
        self.assertEqual(contre_exemple(lambda a, b, c: not (b and c) or a, 3), (False, True, True))

    def test_valeurs_non_booleennes(self):
        """Une formule qui renvoie 0 ou 1 est comparée par sa valeur de vérité."""
        self.assertTrue(equivalentes(lambda a: 1 if a else 0, lambda a: a, 1))

    def test_arret_au_premier_contre_exemple(self):
        """La recherche s'arrête dès la première ligne fausse."""
        appels = []

        def formule(*v):
            appels.append(v)
            return False

        self.assertEqual(contre_exemple(formule, 12), (False,) * 12)
        self.assertEqual(len(appels), 1)

    def test_seize_variables(self):
        """Une tautologie de seize variables : toutes les lignes sont vues."""
        appels = [0]

        def formule(*v):
            appels[0] += 1
            return implique(v[0] and v[15], v[15])

        self.assertTrue(tautologie(formule, 16))
        self.assertEqual(appels[0], 2 ** 16)


if __name__ == "__main__":
    unittest.main()
