import unittest

from compilation import ordre_de_compilation


class TestCompilation(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(
            ordre_de_compilation(["noyau", "io", "app", "cli"], [("noyau", "io"), ("io", "app"), ("noyau", "cli")]),
            ["noyau", "cli", "io", "app"],
        )

    def test_cycle(self):
        """Deux modules qui s'attendent l'un l'autre."""
        self.assertIsNone(ordre_de_compilation(["a", "b"], [("a", "b"), ("b", "a")]))

    def test_sans_dependance(self):
        """Sans dépendance, l'ordre alphabétique."""
        self.assertEqual(ordre_de_compilation(["c", "a", "b"], []), ["a", "b", "c"])


if __name__ == "__main__":
    unittest.main()
