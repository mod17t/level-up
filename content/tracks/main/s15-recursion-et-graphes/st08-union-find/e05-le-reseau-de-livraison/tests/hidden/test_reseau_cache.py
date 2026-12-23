import unittest

from reseau import Reseau

TRONCONS = [
    ("depot", "parc", 100),
    ("parc", "ecole", 150),
    ("ecole", "gare", 100),
    ("depot", "gare", 900),
    ("gare", "port", 400),
    ("parc", "marche", 200),
    ("marche", "port", 300),
    ("ile", "phare", 50),
]


def grille(n):
    troncons = []
    for l in range(n):
        for c in range(n):
            if l + 1 < n:
                troncons.append((f"{l:02d}-{c:02d}", f"{l + 1:02d}-{c:02d}", 10))
            if c + 1 < n:
                troncons.append((f"{l:02d}-{c:02d}", f"{l:02d}-{c + 1:02d}", 10))
    return troncons


class TestReseauCache(unittest.TestCase):
    def test_troncons_paralleles(self):
        """Le plus court de deux tronçons parallèles ; fermer la paire les ferme tous les deux."""
        reseau = Reseau([("a", "b", 50), ("b", "a", 20), ("a", "c", 100), ("c", "b", 100)])
        self.assertEqual(reseau.trajet("a", "b"), (20, ["a", "b"]))
        reseau.fermer("a", "b")
        self.assertEqual(reseau.trajet("a", "b"), (200, ["a", "c", "b"]))

    def test_fermer_inconnu(self):
        """Fermer ou rouvrir une paire sans tronçon : ValueError."""
        reseau = Reseau(TRONCONS)
        with self.assertRaises(ValueError):
            reseau.fermer("depot", "port")
        with self.assertRaises(ValueError):
            reseau.rouvrir("ile", "quai")

    def test_secteurs_apres_fermeture(self):
        """Fermer le seul accès coupe un secteur en deux ; rouvrir le recolle."""
        reseau = Reseau([("a", "b", 1), ("b", "c", 1), ("x", "y", 1)])
        reseau.fermer("c", "b")
        self.assertEqual(reseau.secteurs(), [["a", "b"], ["c"], ["x", "y"]])
        reseau.rouvrir("b", "c")
        self.assertEqual(reseau.secteurs(), [["a", "b", "c"], ["x", "y"]])

    def test_trajet_egalites_et_limites(self):
        """Égalités : moins de tronçons, puis la plus petite liste ; vers soi ; inconnu ; impossible."""
        reseau = Reseau([("a", "b", 10), ("b", "c", 10), ("c", "d", 10), ("a", "z", 15), ("z", "d", 15), ("a", "y", 15), ("y", "d", 15)])
        self.assertEqual(reseau.trajet("a", "d"), (30, ["a", "y", "d"]))
        self.assertEqual(reseau.trajet("a", "a"), (0, ["a"]))
        self.assertIsNone(reseau.trajet("a", "quai"))
        self.assertIsNone(Reseau(TRONCONS).trajet("depot", "ile"))

    def test_tournee_apres_fermeture(self):
        """La tournée suit les trajets du réseau tel qu'il est."""
        reseau = Reseau(TRONCONS)
        reseau.fermer("parc", "ecole")
        self.assertEqual(reseau.tournee("depot", ["port", "ecole"]), (2100, ["ecole", "port"]))

    def test_tournee_limites(self):
        """Sans arrêt : (0, []) ; un arrêt inaccessible : None."""
        reseau = Reseau(TRONCONS)
        self.assertEqual(reseau.tournee("depot", []), (0, []))
        self.assertIsNone(reseau.tournee("depot", ["port", "phare"]))

    def test_tournee_egalite(self):
        """Une boucle carrée se parcourt dans les deux sens : le plus petit ordre."""
        reseau = Reseau([("d", "a", 10), ("a", "b", 10), ("b", "c", 10), ("c", "d", 10)])
        self.assertEqual(reseau.tournee("d", ["c", "a", "b"]), (40, ["a", "b", "c"]))

    def test_tournee_sept_arrets(self):
        """Sept arrêts sur une grille de 50 × 50 carrefours."""
        reseau = Reseau(grille(50))
        arrets = ["10-40", "45-45", "30-05", "05-20", "49-00", "20-20", "00-49"]
        self.assertEqual(reseau.tournee("00-00", arrets), (2460, ["00-49", "10-40", "45-45", "49-00", "30-05", "20-20", "05-20"]))

    def test_liaisons_plusieurs(self):
        """Plusieurs secteurs : les liaisons les moins chères qui relient quelque chose de nouveau."""
        reseau = Reseau([("a", "b", 1), ("c", "d", 1), ("e", "f", 1)])
        candidates = [("a", "c", 5), ("b", "d", 2), ("a", "b", 1), ("d", "e", 9), ("f", "a", 9)]
        self.assertEqual(reseau.liaisons_a_construire(candidates), (11, [("b", "d", 2), ("d", "e", 9)]))

    def test_liaisons_limites(self):
        """Déjà d'un seul tenant : (0, []) ; impossible : None ; hors réseau : ValueError."""
        self.assertEqual(Reseau([("a", "b", 1)]).liaisons_a_construire([("a", "b", 4)]), (0, []))
        self.assertIsNone(Reseau(TRONCONS).liaisons_a_construire([("depot", "port", 1)]))
        with self.assertRaises(ValueError):
            Reseau(TRONCONS).liaisons_a_construire([("ile", "lune", 1)])

    def test_liaisons_ignorent_les_troncons_fermes(self):
        """Un tronçon fermé ne relie plus rien."""
        reseau = Reseau([("a", "b", 1), ("b", "c", 1)])
        reseau.fermer("a", "b")
        self.assertEqual(reseau.liaisons_a_construire([("a", "c", 3)]), (3, [("a", "c", 3)]))

    def test_longueur_negative(self):
        """Une longueur négative est refusée."""
        with self.assertRaises(ValueError):
            Reseau([("a", "b", 5), ("b", "c", -2)])

    def test_entrees_intactes(self):
        """Les listes reçues ne sont pas modifiées."""
        troncons = [("a", "b", 1), ("c", "d", 1)]
        candidates = [("b", "c", 2)]
        arrets = ["d", "b"]
        reseau = Reseau(troncons)
        reseau.tournee("a", ["b"]), reseau.liaisons_a_construire(candidates)
        Reseau([("a", "b", 1), ("b", "d", 1)]).tournee("a", arrets)
        self.assertEqual(troncons, [("a", "b", 1), ("c", "d", 1)])
        self.assertEqual(candidates, [("b", "c", 2)])
        self.assertEqual(arrets, ["d", "b"])
