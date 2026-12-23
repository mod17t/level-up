import unittest

from colis import Colis, ordre_de_chargement


class TestColisInvariants(unittest.TestCase):
    def refuse(self, message, *args):
        with self.assertRaises(ValueError) as erreur:
            Colis(*args)
        self.assertEqual(str(erreur.exception), message, f"Le message attendu est : {message}")

    def test_identifiants(self):
        """Identifiants mal formés refusés."""
        for ident in ("", "C-", "c-12", "C-12a", "X-12", " C-1"):
            with self.subTest(ident=ident):
                self.refuse("identifiant invalide", ident, 1.0, (1, 1, 1))

    def test_poids_limites(self):
        """0 refusé, 25 accepté, négatif refusé."""
        self.refuse("poids invalide", "C-1", 0, (1, 1, 1))
        self.refuse("poids invalide", "C-1", -2, (1, 1, 1))
        self.assertEqual(Colis("C-1", 25, (1, 1, 1)).poids, 25, "Un colis de 25 kg exactement est valide.")

    def test_dimensions(self):
        """Trois entiers strictement positifs."""
        for dims in ((10, 10), (10, 10, 0), (10, -1, 10), (10, 10, 10, 10), (10.5, 10, 10), [10, 10, 10]):
            with self.subTest(dimensions=dims):
                self.refuse("dimensions invalides", "C-1", 1.0, dims)

    def test_priorite(self):
        """Priorité hors de 1 à 3 refusée."""
        for p in (0, 4, -1):
            with self.subTest(priorite=p):
                self.refuse("priorité invalide", "C-1", 1.0, (1, 1, 1), p)

    def test_ordre_des_verifications(self):
        """Plusieurs erreurs : la première dans l'ordre de l'énoncé."""
        self.refuse("identifiant invalide", "X", -1, (0,), 9)
        self.refuse("poids invalide", "C-1", 30, (0,), 9)
        self.refuse("dimensions invalides", "C-1", 1, (0,), 9)

    def test_volume_arrondi(self):
        """Volume arrondi au dixième."""
        self.assertEqual(Colis("C-9", 1, (33, 17, 11)).volume_litres, 6.2, "Le volume est arrondi au dixième.")

    def test_urgent_ne_modifie_pas(self):
        """L'original reste inchangé et la copie est égale sauf la priorité."""
        c = Colis("C-5", 2.0, (10, 20, 30), 2)
        self.assertEqual(c.urgent(), Colis("C-5", 2.0, (10, 20, 30), 3), "urgent() garde tous les autres champs.")
        self.assertEqual(c.priorite, 2, "urgent() ne modifie pas le colis d'origine.")

    def test_ordre_complet(self):
        """Égalité de priorité et de volume : identifiant."""
        lot = [Colis("C-30", 1, (10, 10, 10), 3), Colis("C-04", 1, (10, 10, 10), 3), Colis("C-99", 1, (20, 10, 10), 3), Colis("C-01", 1, (5, 5, 5), 1)]
        self.assertEqual([c.ident for c in ordre_de_chargement(lot)], ["C-99", "C-04", "C-30", "C-01"], "Priorité, puis volume décroissant, puis identifiant.")
