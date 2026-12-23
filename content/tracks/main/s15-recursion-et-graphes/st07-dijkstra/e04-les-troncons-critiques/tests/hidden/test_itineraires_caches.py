import unittest

from itineraires import itineraire, troncons_critiques


class TestItinerairesCaches(unittest.TestCase):
    def test_troncons_paralleles(self):
        """Deux tronçons entre les mêmes carrefours : le plus court compte ; la fermeture les ferme tous."""
        troncons = [("a", "b", 50), ("a", "b", 20), ("a", "c", 100), ("c", "b", 100)]
        self.assertEqual(itineraire(troncons, "a", "b"), (20, ["a", "b"]))
        self.assertEqual(itineraire(troncons, "a", "b", fermes=[("b", "a")]), (200, ["a", "c", "b"]))

    def test_egalite_moins_de_troncons(self):
        """À mètres égaux, le moins de tronçons, même s'il passe par un carrefour plus grand."""
        troncons = [("a", "b", 10), ("b", "c", 10), ("c", "d", 10), ("a", "z", 15), ("z", "d", 15)]
        self.assertEqual(itineraire(troncons, "a", "d"), (30, ["a", "z", "d"]))

    def test_egalite_ordre_des_listes(self):
        """Mêmes mètres, même nombre de tronçons : la plus petite liste de carrefours."""
        troncons = [("a", "y", 5), ("y", "d", 5), ("a", "m", 5), ("m", "d", 5)]
        self.assertEqual(itineraire(troncons, "a", "d"), (10, ["a", "m", "d"]))

    def test_egalite_qui_se_decide_loin(self):
        """Deux chemins égaux qui ne diffèrent qu'au deuxième carrefour de la route."""
        troncons = [("a", "b", 1), ("a", "c", 1), ("b", "x", 1), ("c", "w", 1), ("x", "z", 1), ("w", "z", 1)]
        self.assertEqual(itineraire(troncons, "a", "z"), (3, ["a", "b", "x", "z"]))

    def test_vers_soi_et_inconnu(self):
        """Vers soi-même : 0 m ; un carrefour inconnu : None."""
        troncons = [("a", "b", 5)]
        self.assertEqual(itineraire(troncons, "a", "a"), (0, ["a"]))
        self.assertIsNone(itineraire(troncons, "a", "quai"))
        self.assertIsNone(itineraire(troncons, "quai", "a"))

    def test_longueur_negative(self):
        """Une longueur négative est refusée."""
        with self.assertRaises(ValueError):
            itineraire([("a", "b", 3), ("b", "c", -1)], "a", "c")

    def test_aucun_critique_avec_un_double_egal(self):
        """Un second itinéraire de même longueur : rien n'est critique."""
        troncons = [("a", "b", 5), ("b", "d", 5), ("a", "c", 5), ("c", "d", 5)]
        self.assertEqual(troncons_critiques(troncons, "a", "d"), [])

    def test_critiques_sans_itineraire(self):
        """Pas d'itinéraire du tout : aucun tronçon critique."""
        self.assertEqual(troncons_critiques([("a", "b", 1), ("c", "d", 1)], "a", "d"), [])

    def test_grand_reseau(self):
        """Une grille de 50 × 50 carrefours."""
        troncons = []
        for l in range(50):
            for c in range(50):
                if l + 1 < 50:
                    troncons.append((f"{l:02d}-{c:02d}", f"{l + 1:02d}-{c:02d}", 10))
                if c + 1 < 50:
                    troncons.append((f"{l:02d}-{c:02d}", f"{l:02d}-{c + 1:02d}", 10))
        metres, chemin = itineraire(troncons, "00-00", "49-49")
        self.assertEqual(metres, 980)
        self.assertEqual(chemin[:3], ["00-00", "00-01", "00-02"])

    def test_critiques_d_un_grand_reseau(self):
        """Une grille de 50 × 50 carrefours, et une impasse au bout de l'itinéraire."""
        troncons = []
        for l in range(50):
            for c in range(50):
                if l + 1 < 50:
                    troncons.append((f"{l:02d}-{c:02d}", f"{l + 1:02d}-{c:02d}", 10))
                if c + 1 < 50:
                    troncons.append((f"{l:02d}-{c:02d}", f"{l:02d}-{c + 1:02d}", 10))
        troncons.append(("24-24", "impasse", 10))
        self.assertEqual(
            troncons_critiques(troncons, "00-00", "impasse"),
            [("24-24", "impasse")],
            "dans une grille, chaque tronçon de l'itinéraire a un détour de même longueur ; seul l'accès à l'impasse compte",
        )

    def test_entrees_intactes(self):
        """Les tronçons reçus ne sont pas modifiés."""
        troncons = [("a", "b", 5), ("b", "c", 5)]
        fermes = [("a", "b")]
        itineraire(troncons, "a", "c", fermes), troncons_critiques(troncons, "a", "c")
        self.assertEqual(troncons, [("a", "b", 5), ("b", "c", 5)])
        self.assertEqual(fermes, [("a", "b")])
