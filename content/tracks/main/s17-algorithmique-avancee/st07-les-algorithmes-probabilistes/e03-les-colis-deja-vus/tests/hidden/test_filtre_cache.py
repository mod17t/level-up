import math
import unittest

from filtre import FiltreDeBloom, taille_conseillee


class TestFiltreCache(unittest.TestCase):
    def test_une_case(self):
        """Une seule case : après un ajout, tout peut être présent."""
        filtre = FiltreDeBloom(1, 2)
        self.assertFalse(filtre.peut_contenir("A"))
        filtre.ajouter("A")
        self.assertTrue(filtre.peut_contenir("B"))
        self.assertAlmostEqual(filtre.taux_estime(), (1 - math.exp(-2)) ** 2)

    def test_taille_qui_n_est_pas_un_multiple_de_huit(self):
        """Treize cases : la dernière est dans un octet à moitié utilisé."""
        filtre = FiltreDeBloom(13, 3)
        codes = [f"C{n}" for n in range(40)]
        for code in codes:
            filtre.ajouter(code)
        self.assertTrue(all(filtre.peut_contenir(c) for c in codes))
        self.assertEqual(len(filtre.bits), 2)
        self.assertEqual(filtre.bits[1] >> 5, 0)

    def test_ajout_repete(self):
        """Ajouter deux fois le même code compte deux ajouts, sans changer les cases."""
        filtre = FiltreDeBloom(100, 3)
        filtre.ajouter("X")
        cases = bytes(filtre.bits)
        filtre.ajouter("X")
        self.assertEqual(bytes(filtre.bits), cases)
        self.assertAlmostEqual(filtre.taux_estime(), (1 - math.exp(-0.06)) ** 3)

    def test_cases_exactes(self):
        """Les cases mises à 1 sont exactement celles des positions des codes ajoutés."""
        filtre = FiltreDeBloom(300, 5)
        attendues = set()
        for n in range(20):
            code = f"COLIS-{n}"
            filtre.ajouter(code)
            attendues.update(filtre.positions(code))
        posees = {p for p in range(300) if filtre.bits[p // 8] >> (p % 8) & 1}
        self.assertEqual(posees, attendues)

    def test_taux_mesure(self):
        """Le taux mesuré sur vingt mille codes jamais ajoutés reste proche du taux estimé."""
        taille, k = taille_conseillee(3000, 0.02)
        filtre = FiltreDeBloom(taille, k)
        for n in range(3000):
            filtre.ajouter(f"VU-{n}")
        faux = sum(filtre.peut_contenir(f"NOUVEAU-{n}") for n in range(20_000))
        estime = filtre.taux_estime()
        ecart_type = math.sqrt(20_000 * estime * (1 - estime))
        self.assertLess(abs(faux - 20_000 * estime), 6 * ecart_type)
        self.assertLess(estime, 0.025)

    def test_taille_conseillee_invalide(self):
        """Des paramètres impossibles sont refusés."""
        for n, taux in [(0, 0.01), (10, 0), (10, 1), (10, 1.5), (10, -0.1)]:
            with self.assertRaises(ValueError):
                taille_conseillee(n, taux)

    def test_taille_conseillee_petite(self):
        """Un seul code, un taux large : au moins une fonction de hachage."""
        self.assertEqual(taille_conseillee(1, 0.5), (2, 1))
        self.assertEqual(taille_conseillee(100, 0.001), (1438, 10))
