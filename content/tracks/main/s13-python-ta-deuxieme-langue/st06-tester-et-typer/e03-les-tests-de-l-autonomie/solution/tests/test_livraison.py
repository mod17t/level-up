import unittest

from livraison import peut_livrer, robots_capables


class TestPeutLivrer(unittest.TestCase):
    def test_livraison_proche(self):
        """Un robot chargé livre un colis tout proche."""
        self.assertTrue(peut_livrer(80, 2))

    def test_retour_pile_avec_la_reserve(self):
        """À 70 % sur le plat : 60 % utilisables, soit 40 km aller-retour, 20 km pile."""
        self.assertTrue(peut_livrer(70, 20))

    def test_juste_au_dela(self):
        """Un kilomètre de plus entamerait la réserve."""
        self.assertFalse(peut_livrer(70, 21))

    def test_sous_la_reserve(self):
        """Sous la réserve, aucune livraison, même tout près."""
        self.assertFalse(peut_livrer(8, 1))

    def test_terrains(self):
        """La consommation dépend du terrain : à 100 %, 18 km en côte, 45 km en descente."""
        for terrain, possible, impossible in [("cote", 18, 19), ("descente", 45, 46)]:
            with self.subTest(terrain=terrain):
                self.assertTrue(peut_livrer(100, possible, terrain))
                self.assertFalse(peut_livrer(100, impossible, terrain))

    def test_charges_impossibles(self):
        """Une charge hors de [0, 100] est refusée."""
        for charge in (-1, 101):
            with self.subTest(charge=charge):
                with self.assertRaises(ValueError):
                    peut_livrer(charge, 1)

    def test_terrain_inconnu(self):
        """Un terrain inconnu est refusé."""
        with self.assertRaises(ValueError):
            peut_livrer(80, 1, "escalier")


class TestRobotsCapables(unittest.TestCase):
    def test_tri_et_filtre(self):
        """Seuls les robots capables, du plus chargé au moins chargé."""
        charges = {"R2": 50, "R1": 90, "R3": 20}
        self.assertEqual(robots_capables(charges, 10), ["R1", "R2"])

    def test_egalite_de_charge(self):
        """À charge égale, l'ordre alphabétique des identifiants."""
        charges = {"R9": 80, "R2": 80, "R5": 95}
        self.assertEqual(robots_capables(charges, 5), ["R5", "R2", "R9"])

    def test_aucun_robot(self):
        """Personne de capable : une liste vide."""
        self.assertEqual(robots_capables({"R1": 15}, 10), [])
