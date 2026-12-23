import unittest

from flotte import Flotte, Robot


def flotte_type():
    return Flotte([Robot("R-12", 80, "gare"), Robot("R-03", 25, "gare"), Robot("R-07", 55, "nord")])


class TestFlotte(unittest.TestCase):
    def test_collection(self):
        """len, for (par identifiant), [] et in."""
        f = flotte_type()
        self.assertEqual(len(f), 3)
        self.assertEqual([r.ident for r in f], ["R-03", "R-07", "R-12"])
        self.assertEqual(f["R-07"].zone, "nord")
        self.assertIn("R-12", f)
        self.assertNotIn("R-99", f)

    def test_doublon(self):
        """Deux robots de même identifiant sont refusés."""
        with self.assertRaises(ValueError) as erreur:
            Flotte([Robot("R-1", 50, "gare"), Robot("R-1", 60, "nord")])
        self.assertEqual(str(erreur.exception), "robot en double : R-1")

    def test_disponibles(self):
        """Les robots disponibles, les plus chargés d'abord."""
        self.assertEqual([r.ident for r in flotte_type().disponibles()], ["R-12", "R-07"])

    def test_affecter(self):
        """affecter passe le robot en mission ; repr le compte."""
        f = flotte_type()
        f.affecter("R-12")
        self.assertTrue(f["R-12"].en_mission)
        self.assertEqual(repr(f), "Flotte(3 robots, 1 en mission)")
