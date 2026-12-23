import unittest

from filtre import FiltreDeBloom, taille_conseillee


class TestFiltre(unittest.TestCase):
    def test_aucun_faux_negatif(self):
        """Tous les codes ajoutés sont reconnus."""
        filtre = FiltreDeBloom(2000, 4)
        codes = [f"VOL-{n:06d}" for n in range(200)]
        for code in codes:
            filtre.ajouter(code)
        self.assertTrue(all(filtre.peut_contenir(code) for code in codes))

    def test_filtre_vide(self):
        """Un filtre vide ne contient rien et ne se trompe jamais."""
        filtre = FiltreDeBloom(64, 3)
        self.assertFalse(filtre.peut_contenir("VOL-000001"))
        self.assertEqual(filtre.taux_estime(), 0)

    def test_taux_estime(self):
        """Mille ajouts dans dix mille cases avec sept positions."""
        filtre = FiltreDeBloom(10_000, 7)
        for n in range(1000):
            filtre.ajouter(f"VOL-{n}")
        self.assertAlmostEqual(filtre.taux_estime(), 0.008193, places=5)

    def test_taille_conseillee(self):
        """Un million de codes à 1 %."""
        self.assertEqual(taille_conseillee(1_000_000, 0.01), (9_585_059, 7))
