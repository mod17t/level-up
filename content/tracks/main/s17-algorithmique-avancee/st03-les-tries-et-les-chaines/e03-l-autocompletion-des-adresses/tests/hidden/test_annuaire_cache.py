import random
import unittest

from annuaire import Annuaire


class TestAnnuaireCache(unittest.TestCase):
    def test_k_nul(self):
        """Zéro suggestion demandée."""
        a = Annuaire()
        a.ajouter("PLACE")
        self.assertEqual(a.suggestions("P", 0), [])

    def test_prefixe_vide(self):
        """Le préfixe vide propose les premières adresses de tout l'annuaire."""
        a = Annuaire()
        for adresse in ["b", "a", "ab", "", "c"]:
            a.ajouter(adresse)
        self.assertEqual(a.suggestions("", 3), ["", "a", "ab"])

    def test_retirer_un_prefixe_d_une_autre(self):
        """Retirer RUE garde RUE BASSE, et réciproquement."""
        a = Annuaire()
        a.ajouter("RUE")
        a.ajouter("RUE BASSE")
        self.assertTrue(a.retirer("RUE"))
        self.assertEqual(a.suggestions("R", 5), ["RUE BASSE"])
        self.assertEqual(a.noeuds(), 9)
        a.ajouter("RUE")
        self.assertTrue(a.retirer("RUE BASSE"))
        self.assertEqual(a.suggestions("R", 5), ["RUE"])
        self.assertEqual(a.noeuds(), 3)

    def test_retirer_absente_sans_trace(self):
        """Retirer une adresse absente, ou un simple préfixe, ne change rien."""
        a = Annuaire()
        a.ajouter("QUAI EST")
        self.assertFalse(a.retirer("QUAI"))
        self.assertFalse(a.retirer("QUAI OUEST"))
        self.assertEqual(a.compter("QUAI"), 1)
        self.assertEqual(a.noeuds(), 8)

    def test_tout_retirer(self):
        """Quand toutes les adresses sont retirées, il ne reste aucun nœud."""
        a = Annuaire()
        adresses = ["ALLEE", "ALLEE A", "ALLEE B", "AVENUE", "BD"]
        for adresse in adresses:
            a.ajouter(adresse)
        for adresse in reversed(adresses):
            self.assertTrue(a.retirer(adresse))
        self.assertEqual(a.noeuds(), 0)
        self.assertEqual(a.compter(""), 0)
        self.assertEqual(a.suggestions("", 5), [])

    def test_operations_aleatoires(self):
        """Des milliers d'ajouts et de retraits comparés à un ensemble trié."""
        rng = random.Random(1533)
        a, modele = Annuaire(), set()
        for _ in range(3000):
            mot = "".join(rng.choice("abc") for _ in range(rng.randint(0, 5)))
            if rng.random() < 0.6:
                a.ajouter(mot)
                modele.add(mot)
            else:
                self.assertEqual(a.retirer(mot), mot in modele)
                modele.discard(mot)
            prefixe = mot[:rng.randint(0, len(mot))]
            attendu = sorted(m for m in modele if m.startswith(prefixe))
            self.assertEqual(a.compter(prefixe), len(attendu))
            self.assertEqual(a.suggestions(prefixe, 4), attendu[:4])

    def test_adresse_tres_longue(self):
        """Une adresse de cinquante mille caractères."""
        a = Annuaire()
        longue = "A" * 50_000
        a.ajouter(longue)
        a.ajouter("AB")
        suggestions = a.suggestions("A", 2)
        self.assertEqual([len(s) for s in suggestions], [50_000, 2])
        self.assertEqual(suggestions[1], "AB")
        self.assertTrue(a.retirer(longue))
        self.assertEqual(a.noeuds(), 2)
