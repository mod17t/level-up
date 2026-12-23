import unittest

from releve import analyser

H = "2026-05-03T0{}:00:00+00:00"


class TestReleveCache(unittest.TestCase):
    def test_aucune_ligne(self):
        """Un fichier vide."""
        self.assertEqual(analyser([]), {"robots": {}, "rejetees": []})

    def test_lignes_abimees(self):
        """Chaque défaut rejette sa ligne, et seulement elle."""
        lignes = [
            "pas-une-date robot=R-1 batterie=50",
            "2026-05-03T02:00:00+00:00 batterie=50",
            "2026-05-03T02:00:00+00:00 robot=R-1",
            "2026-05-03T02:00:00+00:00 robot=R-1 batterie=101",
            "2026-05-03T02:00:00+00:00 robot=R-1 batterie=-4",
            "2026-05-03T02:00:00+00:00 robot=R-1 batterie=50.5",
            "2026-05-03T02:00:00+00:00 robot= batterie=50",
            "2026-05-03T02:00:00 robot=R-1 batterie=50",
            "   ",
            "2026-05-03T02:00:00+00:00 robot=R-1 batterie=100",
            "2026-05-03T02:30:00+02:00 robot=R-1 batterie=0",
        ]
        resultat = analyser(lignes)
        self.assertEqual(resultat["rejetees"], [1, 2, 3, 4, 5, 6, 7, 8], "Une ligne vide est ignorée, pas rejetée ; un horodatage sans fuseau est illisible.")
        self.assertEqual(resultat["robots"]["R-1"]["releves"], 2)

    def test_fuseaux(self):
        """L'ordre du temps tient compte des fuseaux."""
        resultat = analyser([
            "2026-05-03T03:00:00+02:00 robot=R-2 batterie=40",
            "2026-05-03T02:00:00+00:00 robot=R-2 batterie=55",
        ])
        self.assertEqual(resultat["robots"]["R-2"]["derniere"], 55, "03:00 à Paris (+02:00) est plus tôt que 02:00 en temps universel.")

    def test_egalite(self):
        """À horodatage égal, la ligne la plus loin dans le fichier est la plus récente."""
        resultat = analyser([H.format(2) + " robot=R-3 batterie=80", H.format(2) + " robot=R-3 batterie=78"])
        self.assertEqual(resultat["robots"]["R-3"]["derniere"], 78)

    def test_a_surveiller(self):
        """Batterie basse, chute brutale, ou rien à signaler."""
        resultat = analyser([
            H.format(1) + " robot=bas batterie=15",
            H.format(2) + " robot=bas batterie=14",
            H.format(1) + " robot=limite batterie=15",
            H.format(1) + " robot=chute batterie=90",
            H.format(3) + " robot=chute batterie=59",
            H.format(4) + " robot=chute batterie=58",
            H.format(1) + " robot=pile30 batterie=90",
            H.format(2) + " robot=pile30 batterie=60",
            H.format(3) + " robot=recharge batterie=20",
            H.format(1) + " robot=recharge batterie=95",
            H.format(2) + " robot=recharge batterie=70",
        ])["robots"]
        self.assertTrue(resultat["bas"]["a_surveiller"], "14 est sous 15.")
        self.assertFalse(resultat["limite"]["a_surveiller"], "15 n'est pas sous 15.")
        self.assertTrue(resultat["chute"]["a_surveiller"], "90 puis 59 : une chute de 31 points.")
        self.assertFalse(resultat["pile30"]["a_surveiller"], "Une chute de 30 points pile n'est pas « plus de 30 ».")
        self.assertTrue(resultat["recharge"]["a_surveiller"], "Dans l'ordre du temps : 95, 70, 20, soit une chute de 50 points entre 02:00 et 03:00.")

    def test_plusieurs_robots(self):
        """Plusieurs robots mélangés, clés supplémentaires ignorées."""
        resultat = analyser([
            H.format(1) + " robot=A batterie=50 vitesse=3",
            H.format(1) + " zone=nord robot=B batterie=70",
            H.format(2) + " robot=A batterie=45",
            H.format(3) + " robot=B batterie=72 robot_secours=C",
        ])
        self.assertEqual(resultat["robots"], {
            "A": {"releves": 2, "minimum": 45, "derniere": 45, "a_surveiller": False},
            "B": {"releves": 2, "minimum": 70, "derniere": 72, "a_surveiller": False},
        })


if __name__ == "__main__":
    unittest.main()
