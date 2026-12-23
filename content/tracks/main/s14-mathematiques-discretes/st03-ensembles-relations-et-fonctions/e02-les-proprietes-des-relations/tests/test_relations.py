import unittest

from relations import antisymetrique, classes, fermeture_transitive, transitive


class TestRelations(unittest.TestCase):
    def test_pas_transitive(self):
        """1 → 2 → 3 sans 1 → 3."""
        self.assertFalse(transitive({(1, 2), (2, 3)}))

    def test_fermeture_du_ticket(self):
        """La fermeture ajoute (1, 3)."""
        self.assertEqual(fermeture_transitive({1, 2, 3}, {(1, 2), (2, 3)}), {(1, 2), (2, 3), (1, 3)})

    def test_pas_antisymetrique(self):
        """(1, 2) et (2, 1) avec 1 ≠ 2."""
        self.assertFalse(antisymetrique({(1, 2), (2, 1)}))

    def test_classes_modulo_trois(self):
        """Même reste modulo 3."""
        E = {0, 1, 2, 3, 4, 5}
        self.assertEqual(classes(E, {(x, y) for x in E for y in E if x % 3 == y % 3}), [[0, 3], [1, 4], [2, 5]])

    def test_pas_une_equivalence(self):
        """Une relation non symétrique n'a pas de classes."""
        E = {0, 1, 2, 3, 4, 5}
        with self.assertRaises(ValueError):
            classes(E, {(x, x) for x in E} | {(0, 1)})


if __name__ == "__main__":
    unittest.main()
