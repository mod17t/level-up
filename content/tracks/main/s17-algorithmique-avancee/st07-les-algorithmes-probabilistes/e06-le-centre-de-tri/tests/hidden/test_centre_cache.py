import random
import unittest

from centre import CentreDeTri


class Modele:
    """Le même centre, écrit sans structure : lent mais évident."""

    def __init__(self, n):
        self.charges = [0] * n
        self.regles = {}

    def plage(self, code):
        meilleur = None
        for prefixe, plage in self.regles.items():
            if code.startswith(prefixe) and (meilleur is None or len(prefixe) > len(meilleur)):
                meilleur = prefixe
        return None if meilleur is None else self.regles[meilleur]

    def affecter(self, code, colis):
        plage = self.plage(code)
        if plage is None:
            return None
        quai = min(range(*plage), key=lambda q: (self.charges[q], q))
        self.charges[quai] += colis
        return quai


class TestCentreCache(unittest.TestCase):
    def test_nombre_de_quais_invalide(self):
        """Un centre sans quai est refusé."""
        with self.assertRaises(ValueError):
            CentreDeTri(0)

    def test_regle_invalide_sans_trace(self):
        """Une plage vide ou hors des quais est refusée et ne remplace rien."""
        centre = CentreDeTri(5)
        centre.ajouter_regle("A", 0, 2)
        for g, d in [(2, 2), (3, 1), (-1, 2), (0, 6)]:
            with self.assertRaises(ValueError):
                centre.ajouter_regle("A", g, d)
        self.assertEqual(centre.plage("AB"), (0, 2))

    def test_remplacer_une_regle(self):
        """Une règle de même préfixe remplace l'ancienne."""
        centre = CentreDeTri(6)
        centre.ajouter_regle("13", 0, 2)
        centre.ajouter_regle("13", 4, 6)
        self.assertEqual(centre.plage("13008"), (4, 6))
        self.assertEqual(centre.affecter("13008"), 4)

    def test_retirer_une_regle(self):
        """Après le retrait, la règle moins précise reprend la main."""
        centre = CentreDeTri(6)
        centre.ajouter_regle("", 0, 6)
        centre.ajouter_regle("69", 0, 3)
        centre.ajouter_regle("6900", 3, 4)
        self.assertTrue(centre.retirer_regle("6900"))
        self.assertEqual(centre.plage("69001"), (0, 3))
        self.assertFalse(centre.retirer_regle("6900"))
        self.assertFalse(centre.retirer_regle("690"))
        self.assertTrue(centre.retirer_regle(""))
        self.assertIsNone(centre.plage("31000"))
        self.assertEqual(centre.plage("69"), (0, 3))

    def test_prefixe_plus_long_que_le_code(self):
        """Une règle plus longue que le code ne s'applique pas."""
        centre = CentreDeTri(4)
        centre.ajouter_regle("7501", 0, 1)
        centre.ajouter_regle("7", 2, 4)
        self.assertEqual(centre.plage("750"), (2, 4))

    def test_colis_invalides_sans_trace(self):
        """Des quantités invalides sont refusées et ne changent aucune charge."""
        centre = CentreDeTri(3)
        centre.ajouter_regle("", 0, 3)
        centre.affecter("X", colis=2)
        with self.assertRaises(ValueError):
            centre.affecter("X", colis=0)
        with self.assertRaises(ValueError):
            centre.liberer(0, 3)
        with self.assertRaises(ValueError):
            centre.liberer(0, 0)
        self.assertEqual((centre.charge(0), centre.total(0, 3)), (2, 2))

    def test_un_seul_quai(self):
        """Un centre d'un seul quai."""
        centre = CentreDeTri(1)
        centre.ajouter_regle("Z", 0, 1)
        self.assertEqual(centre.affecter("Z1", 3), 0)
        centre.liberer(0, 3)
        self.assertEqual(centre.total(0, 1), 0)

    def test_operations_aleatoires(self):
        """Des milliers d'opérations mêlées comparées au modèle sans structure."""
        rng = random.Random(1500)
        for n in (1, 3, 7, 12):
            centre, modele = CentreDeTri(n), Modele(n)
            for _ in range(500):
                choix = rng.random()
                prefixe = "".join(rng.choice("ab") for _ in range(rng.randint(0, 3)))
                if choix < 0.15:
                    g = rng.randrange(n)
                    d = rng.randint(g + 1, n)
                    centre.ajouter_regle(prefixe, g, d)
                    modele.regles[prefixe] = (g, d)
                elif choix < 0.2:
                    self.assertEqual(centre.retirer_regle(prefixe), prefixe in modele.regles)
                    modele.regles.pop(prefixe, None)
                elif choix < 0.85:
                    code = prefixe + "".join(rng.choice("ab") for _ in range(rng.randint(0, 3)))
                    colis = rng.randint(1, 4)
                    self.assertEqual(centre.affecter(code, colis), modele.affecter(code, colis), code)
                else:
                    q = rng.randrange(n)
                    colis = rng.randint(1, 3)
                    if colis > modele.charges[q]:
                        with self.assertRaises(ValueError):
                            centre.liberer(q, colis)
                    else:
                        centre.liberer(q, colis)
                        modele.charges[q] -= colis
                g = rng.randrange(n)
                d = rng.randint(g, n)
                self.assertEqual(centre.total(g, d), sum(modele.charges[g:d]))
            self.assertEqual([centre.charge(q) for q in range(n)], modele.charges)

    def test_beaucoup_de_regles(self):
        """Vingt mille règles longues, puis quatre mille colis."""
        centre = CentreDeTri(5000)
        for r in range(20_000):
            centre.ajouter_regle(f"FR-{r:05d}-", r % 4000, r % 4000 + 1000)
        for c in range(4_000):
            code = f"FR-{(c * 7) % 20_000:05d}-{c}"
            quai = centre.affecter(code)
            g, d = centre.plage(code)
            self.assertTrue(g <= quai < d)
        self.assertEqual(centre.total(0, 5000), 4_000)
        self.assertIsNone(centre.affecter("BE-00001-1"))
