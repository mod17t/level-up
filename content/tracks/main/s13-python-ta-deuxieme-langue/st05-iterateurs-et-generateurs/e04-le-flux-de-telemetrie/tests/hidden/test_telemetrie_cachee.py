import unittest
from itertools import islice

from telemetrie import alertes, lire_trames, resume


def piege(lignes):
    """Donne les lignes, puis échoue si on lui en demande davantage."""
    yield from lignes
    raise RuntimeError("lecture au-delà du nécessaire")


class TestTelemetrieCachee(unittest.TestCase):
    def test_lignes_invalides(self):
        """Toutes les sortes de lignes invalides sont ignorées."""
        lignes = [
            "", "   ", "#x", "R-1;t;50", "R-1;t;50;1;2", ";t;50;1", "R-1;;50;1", "R-1;t;abc;1", "R-1;t;101;1",
            "R-1;t;-1;1", "R-1;t;50;-0.5", "R-1;t;nan;1", "R-1;t;50;nan", " R-2 ; t ; 0 ; 0 ", "R-3;t;100;12",
        ]
        self.assertEqual(list(lire_trames(lignes)), [("R-2", "t", 0.0, 0.0), ("R-3", "t", 100.0, 12.0)], "Seules les lignes valides donnent une trame.")

    def test_lecture_paresseuse(self):
        """lire_trames ne lit rien à l'appel, et pas plus que nécessaire ensuite."""
        trames = lire_trames(piege(["R-1;t;50;1", "R-2;t;50;1"]))
        self.assertEqual(list(islice(trames, 2)), [("R-1", "t", 50.0, 1.0), ("R-2", "t", 50.0, 1.0)], "lire_trames donne les trames au fur et à mesure.")

    def test_alertes_paresseuses(self):
        """alertes ne lit pas plus de trames que nécessaire."""
        lignes = ["R-1;t1;10;1", "R-2;t1;90;9", "R-1;t2;10;1"]
        self.assertEqual(list(islice(alertes(lire_trames(piege(lignes))), 2)), [("batterie", "R-1", "t1"), ("vitesse", "R-2", "t1")], "alertes doit s'arrêter dès que les alertes demandées sont trouvées.")

    def test_reamorcage(self):
        """Remonter au seuil réarme l'alerte ; rester en dessous, non."""
        trames = [("R-1", f"t{i}", c, 1.0) for i, c in enumerate([25, 19, 18, 20, 19.9, 19])]
        self.assertEqual(list(alertes(trames)), [("batterie", "R-1", "t1"), ("batterie", "R-1", "t4")], "Une remontée au seuil (20 compris) réarme l'alerte batterie.")

    def test_premiere_trame_deja_basse(self):
        """Un robot dont la première trame est sous le seuil déclenche une alerte."""
        self.assertEqual(list(alertes([("R-9", "t0", 5.0, 0.0)])), [("batterie", "R-9", "t0")], "La première trame d'un robot sous le seuil déclenche une alerte.")

    def test_deux_alertes_meme_trame(self):
        """Batterie puis vitesse sur la même trame ; seuils personnalisés ; robots indépendants."""
        trames = [("R-1", "t0", 50.0, 2.0), ("R-2", "t0", 50.0, 2.0), ("R-1", "t1", 39.0, 4.5), ("R-2", "t1", 41.0, 4.0), ("R-1", "t2", 30.0, 5.0)]
        self.assertEqual(list(alertes(trames, seuil=40, vitesse_max=4.0)), [("batterie", "R-1", "t1"), ("vitesse", "R-1", "t1")], "Sur une même trame, batterie avant vitesse ; une alerte par épisode et par robot.")

    def test_vitesse_egale_au_maximum(self):
        """Une vitesse égale au maximum n'est pas un excès et réarme l'alerte."""
        trames = [("R-1", "t0", 50.0, 7.0), ("R-1", "t1", 50.0, 6.0), ("R-1", "t2", 50.0, 6.01)]
        self.assertEqual([a[2] for a in alertes(trames)], ["t0", "t2"], "Une vitesse égale à vitesse_max n'est pas un excès.")

    def test_resume_tri(self):
        """resume range les robots par identifiant."""
        trames = [("R-9", "t", 40.0, 1.0), ("R-1", "t", 60.0, 1.0), ("R-9", "t", 35.5, 1.0)]
        self.assertEqual(list(resume(iter(trames)).items()), [("R-1", {"trames": 1, "charge_min": 60.0}), ("R-9", {"trames": 2, "charge_min": 35.5})], "Les robots sont rangés par identifiant.")
