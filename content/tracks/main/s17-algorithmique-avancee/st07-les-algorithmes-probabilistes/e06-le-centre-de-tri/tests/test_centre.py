import unittest

from centre import CentreDeTri


class TestCentre(unittest.TestCase):
    def test_regle_la_plus_precise(self):
        """La règle au plus long préfixe l'emporte."""
        centre = CentreDeTri(10)
        centre.ajouter_regle("75", 0, 5)
        centre.ajouter_regle("750", 5, 7)
        self.assertEqual(centre.plage("75011-B"), (5, 7))
        self.assertEqual(centre.plage("75120-A"), (0, 5))
        self.assertIsNone(centre.plage("69001"))

    def test_quai_le_moins_charge(self):
        """Les colis se répartissent sur les quais de la plage."""
        centre = CentreDeTri(4)
        centre.ajouter_regle("A", 1, 4)
        self.assertEqual([centre.affecter("A1") for _ in range(4)], [1, 2, 3, 1])
        self.assertEqual(centre.affecter("A2", colis=5), 2)
        self.assertEqual(centre.total(0, 4), 9)
        self.assertEqual(centre.charge(2), 6)

    def test_liberer(self):
        """Un camion part : le quai redevient le moins chargé."""
        centre = CentreDeTri(3)
        centre.ajouter_regle("", 0, 3)
        for _ in range(6):
            centre.affecter("X")
        centre.liberer(2, 2)
        self.assertEqual(centre.affecter("X"), 2)

    def test_aucune_regle(self):
        """Un code sans règle n'est envoyé nulle part, et rien ne change."""
        centre = CentreDeTri(2)
        centre.ajouter_regle("B", 0, 2)
        self.assertIsNone(centre.affecter("C9"))
        self.assertEqual(centre.total(0, 2), 0)

    def test_grande_nuit(self):
        """Dix mille quais, deux mille règles, six mille colis."""
        centre = CentreDeTri(10_000)
        for r in range(2000):
            centre.ajouter_regle(f"{r:04d}", (r * 5) % 9000, (r * 5) % 9000 + 1000)
        centre.ajouter_regle("", 0, 10_000)
        for c in range(6_000):
            centre.affecter(f"{c % 2500:04d}-{c}")
        self.assertEqual(centre.total(0, 10_000), 6_000)
        self.assertEqual(max(centre.charge(q) for q in range(10_000)), 2)
