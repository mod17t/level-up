import random
import unittest

from codes import bords, completer_en_miroir, periode


def bords_directs(code):
    return [k for k in range(len(code) - 1, 0, -1) if code[:k] == code[-k:]]


def periode_directe(code):
    return next(p for p in range(1, len(code) + 1) if code[p:] == code[:len(code) - p])


def miroir_direct(code):
    for i in range(len(code) + 1):
        suite = code[i:]
        if suite == suite[::-1]:
            return code + code[:i][::-1]


class TestCodesCaches(unittest.TestCase):
    def test_codes_courts(self):
        """Codes vides et d'un caractère."""
        self.assertEqual(bords(""), [])
        self.assertEqual(bords("x"), [])
        self.assertEqual(periode("x"), 1)
        self.assertEqual(completer_en_miroir(""), "")
        self.assertEqual(completer_en_miroir("x"), "x")

    def test_periode_code_vide(self):
        """Un code vide n'a pas de période."""
        with self.assertRaises(ValueError):
            periode("")

    def test_caracteres_quelconques(self):
        """Des codes avec des caractères de contrôle, des espaces et des accents."""
        for code in ["\0a\0", "a#b#a#", "é è é", "#\0#\0", "\0"]:
            self.assertEqual(bords(code), bords_directs(code), repr(code))
            self.assertEqual(periode(code), periode_directe(code), repr(code))
            self.assertEqual(completer_en_miroir(code), miroir_direct(code), repr(code))

    def test_cas_aleatoires(self):
        """Trois mille codes courts sur un petit alphabet, comparés aux définitions."""
        rng = random.Random(1534)
        for _ in range(3000):
            code = "".join(rng.choice("ab#\0") for _ in range(rng.randint(1, 12)))
            self.assertEqual(bords(code), bords_directs(code), repr(code))
            self.assertEqual(periode(code), periode_directe(code), repr(code))
            self.assertEqual(completer_en_miroir(code), miroir_direct(code), repr(code))

    def test_code_auto_similaire(self):
        """Un code de deux lettres construit en recopiant sans cesse son image inversée."""
        code = "a"
        for _ in range(11):
            code = code + code.translate(str.maketrans("ab", "ba"))
        code = "b" + code
        self.assertTrue(completer_en_miroir(code) == miroir_direct(code), "Le résultat doit être le plus court palindrome qui commence par le code.")

    def test_longue_repetition(self):
        """Cent mille fois le même caractère."""
        code = "z" * 100_000
        self.assertEqual(len(bords(code)), 99_999)
        self.assertEqual(bords(code)[:2], [99_999, 99_998])
        self.assertEqual(periode(code), 1)
        self.assertEqual(completer_en_miroir(code), code)

    def test_longue_periode_cassee(self):
        """Une longue période répétée, cassée au tout dernier caractère (trois cent mille caractères)."""
        code = "abc" * 100_000 + "x"
        self.assertEqual(periode(code), 300_001)
        self.assertEqual(bords(code), [])

    def test_long_palindrome_presque_complet(self):
        """Un long code dont seul le premier caractère empêche d'être un palindrome."""
        code = "b" + "a" * 99_999
        miroir = completer_en_miroir(code)
        self.assertEqual(len(miroir), 100_001)
        self.assertEqual(miroir[-1], "b")
