import unittest

from rapport import resumer


class TestResumer(unittest.TestCase):
    def test_exemple_du_ticket(self):
        """Le journal du ticket : deux robots, aucun invalide."""
        lignes = [
            "# journal du 14 mars",
            "R-07;2027-03-14T08:12;livre;1.8",
            "R-12;2027-03-14T08:15;echec;0.4",
            "R-07;2027-03-14T09:02;livre;2.35",
        ]
        self.assertEqual(resumer(lignes), {
            "robots": {"R-07": {"livres": 2, "echecs": 0, "km": 4.15}, "R-12": {"livres": 0, "echecs": 1, "km": 0.4}},
            "invalides": [],
        })

    def test_lignes_invalides(self):
        """Les numéros des lignes invalides sont relevés."""
        lignes = [
            "R-07;2027-03-14T08:12;livre;1.8",
            "R-07;2027-03-14T08:20;perdu;1.0",
            "R-07;2027-03-14T08:30;livre",
            "R-07;2027-03-14T08:40;livre;1,5",
        ]
        self.assertEqual(resumer(lignes)["invalides"], [2, 3, 4])

    def test_ordre_des_robots(self):
        """Les robots sont rangés par identifiant."""
        lignes = ["R-20;t;livre;1", "R-03;t;livre;1", "R-11;t;echec;0"]
        self.assertEqual(list(resumer(lignes)["robots"]), ["R-03", "R-11", "R-20"])
