import unittest

from flotte import Flotte, Robot


class TestFlotteCachee(unittest.TestCase):
    def test_vide_et_singulier(self):
        """Flotte vide, puis un seul robot."""
        f = Flotte()
        self.assertEqual((len(f), list(f), repr(f)), (0, [], "Flotte(0 robot, 0 en mission)"), "Une flotte vide a zéro robot.")
        f.ajouter(Robot("R-1", 90, "gare"))
        self.assertEqual(repr(f), "Flotte(1 robot, 0 en mission)", "Au singulier : 1 robot.")

    def test_constructeur_avec_generateur(self):
        """Le constructeur accepte n'importe quel itérable."""
        f = Flotte(Robot(f"R-{i}", 50, "gare") for i in range(3))
        self.assertEqual(len(f), 3, "Le constructeur accepte un générateur.")

    def test_in_avec_robot_et_autres_types(self):
        """in accepte un robot ou un identifiant ; autre chose : False."""
        f = Flotte([Robot("R-1", 50, "gare")])
        self.assertIn(Robot("R-1", 10, "nord"), f, "Un robot est cherché par son identifiant.")
        self.assertNotIn(42, f, "Une valeur qui n'est ni un robot ni une chaîne n'est pas dans la flotte.")
        self.assertNotIn(None, f, "None n'est pas dans la flotte.")
        self.assertNotIn([1], f, "Une liste n'est pas dans la flotte : in renvoie False sans lever d'erreur, quel que soit le type.")

    def test_absents(self):
        """[] et retirer lèvent KeyError pour un robot absent."""
        f = Flotte([Robot("R-1", 50, "gare")])
        with self.assertRaises(KeyError, msg="Un robot absent lève KeyError."):
            f["R-9"]
        with self.assertRaises(KeyError, msg="Retirer un robot absent lève KeyError."):
            f.retirer("R-9")
        with self.assertRaises(KeyError, msg="Affecter un robot absent lève KeyError."):
            f.affecter("R-9")

    def test_retirer_puis_ajouter(self):
        """retirer renvoie le robot ; on peut ensuite le rajouter."""
        f = Flotte([Robot("R-1", 50, "gare"), Robot("R-2", 50, "gare")])
        r = f.retirer("R-1")
        self.assertEqual((r.ident, len(f), "R-1" in f), ("R-1", 1, False), "retirer renvoie le robot retiré.")
        f.ajouter(r)
        self.assertEqual([x.ident for x in f], ["R-1", "R-2"], "L'ordre reste celui des identifiants après un nouvel ajout.")
        with self.assertRaises(ValueError, msg="ajouter refuse un doublon."):
            f.ajouter(Robot("R-2", 10, "nord"))

    def test_disponibles_filtres(self):
        """Zone, charge minimale, robots en mission, égalités de charge."""
        f = Flotte([
            Robot("R-5", 60, "gare"), Robot("R-2", 60, "gare"), Robot("R-9", 30, "gare"),
            Robot("R-4", 29.9, "gare"), Robot("R-8", 95, "gare", en_mission=True), Robot("R-1", 99, "nord"),
        ])
        self.assertEqual([r.ident for r in f.disponibles(zone="gare")], ["R-2", "R-5", "R-9"], "Disponibles : hors mission, charge suffisante, bonne zone, triés.")
        self.assertEqual([r.ident for r in f.disponibles(charge_min=70)], ["R-1"], "charge_min remplace le seuil par défaut.")

    def test_affecter_refuse(self):
        """Déjà en mission ou charge trop faible : RuntimeError, rien ne change."""
        f = Flotte([Robot("R-1", 29, "gare"), Robot("R-2", 50, "gare", en_mission=True)])
        for ident in ("R-1", "R-2"):
            with self.assertRaises(RuntimeError, msg="Un robot indisponible ne peut pas être affecté."):
                f.affecter(ident)
        self.assertEqual(repr(f), "Flotte(2 robots, 1 en mission)", "Un refus ne change pas la flotte.")

    def test_affecter_charge_au_seuil(self):
        """Une charge pile au seuil suffit pour partir en mission."""
        f = Flotte([Robot("R-3", 30, "gare")])
        f.affecter("R-3")
        self.assertEqual(repr(f), "Flotte(1 robot, 1 en mission)", "Un robot chargé exactement au seuil peut être affecté.")
