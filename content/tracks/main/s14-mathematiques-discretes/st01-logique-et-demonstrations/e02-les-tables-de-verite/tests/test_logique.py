import unittest

from logique import contre_exemple, equivalentes, implique, tautologie


class TestLogique(unittest.TestCase):
    def test_tautologie_simple(self):
        """(a et b) ⇒ a est toujours vraie."""
        self.assertTrue(tautologie(lambda a, b: implique(a and b, a), 2))

    def test_pas_une_tautologie(self):
        """a ⇒ b est fausse pour a vraie et b fausse."""
        self.assertFalse(tautologie(lambda a, b: implique(a, b), 2))

    def test_reciproque_non_equivalente(self):
        """Une implication n'équivaut pas à sa réciproque."""
        self.assertFalse(equivalentes(lambda a, b: implique(a, b), lambda a, b: implique(b, a), 2))

    def test_contre_exemple_du_ticket(self):
        """La seule ligne fausse de a ⇒ b."""
        self.assertEqual(contre_exemple(lambda a, b: implique(a, b), 2), (True, False))

    def test_zero_variable(self):
        """Une formule sans variable a une seule ligne."""
        self.assertIsNone(contre_exemple(lambda: True, 0))
        self.assertEqual(contre_exemple(lambda: False, 0), ())


if __name__ == "__main__":
    unittest.main()
