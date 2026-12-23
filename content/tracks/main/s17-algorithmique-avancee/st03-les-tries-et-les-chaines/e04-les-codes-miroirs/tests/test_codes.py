import unittest

from codes import bords, completer_en_miroir, periode


class TestCodes(unittest.TestCase):
    def test_bords(self):
        """Les bords de quelques codes."""
        self.assertEqual(bords("abacaba"), [3, 1])
        self.assertEqual(bords("aaaa"), [3, 2, 1])
        self.assertEqual(bords("abcd"), [])

    def test_periode(self):
        """Les périodes de l'énoncé."""
        self.assertEqual(periode("abcabca"), 3)
        self.assertEqual(periode("abcd"), 4)
        self.assertEqual(periode("zzz"), 1)

    def test_miroir(self):
        """Les exemples de l'énoncé."""
        self.assertEqual(completer_en_miroir("tapis"), "tapisipat")
        self.assertEqual(completer_en_miroir("radar"), "radar")
        self.assertEqual(completer_en_miroir("abaa"), "abaaba")

    def test_long_code_repetitif(self):
        """Cent mille caractères presque tous identiques."""
        code = "a" * 99_999 + "b"
        self.assertEqual(bords(code), [])
        self.assertEqual(periode(code), 100_000)
        self.assertEqual(len(completer_en_miroir(code)), 199_999)
