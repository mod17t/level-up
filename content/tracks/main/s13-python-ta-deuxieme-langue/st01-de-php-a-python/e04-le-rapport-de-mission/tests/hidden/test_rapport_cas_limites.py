import unittest

from rapport import resumer


class TestResumerCasLimites(unittest.TestCase):
    def test_lignes_ignorees(self):
        """Lignes vides, faites d'espaces ou de commentaire : ignorées, mais comptées dans la numérotation."""
        lignes = ["", "   ", "# commentaire", "R-09;t;livre;x"]
        self.assertEqual(resumer(lignes), {"robots": {}, "invalides": [4]}, "Les lignes vides et les commentaires sont ignorés mais gardent leur numéro.")

    def test_espaces_autour_des_champs(self):
        """Les espaces autour des champs ne comptent pas."""
        lignes = ["  R-07 ; 2027-03-14T08:12 ; livre ; 1.25  "]
        self.assertEqual(resumer(lignes)["robots"], {"R-07": {"livres": 1, "echecs": 0, "km": 1.25}}, "Les espaces autour de chaque champ ne comptent pas.")

    def test_distances_refusees(self):
        """Distance négative, vide, non numérique ou nan : ligne invalide."""
        lignes = ["R-01;t;livre;-0.1", "R-01;t;livre;", "R-01;t;livre;abc", "R-01;t;livre;nan", "R-01;t;livre;0"]
        self.assertEqual(resumer(lignes), {"robots": {"R-01": {"livres": 1, "echecs": 0, "km": 0.0}}, "invalides": [1, 2, 3, 4]}, "Une distance doit être un nombre positif ou nul.")

    def test_robot_vide_et_champs_en_trop(self):
        """Robot vide ou cinq champs : ligne invalide."""
        lignes = [" ;t;livre;1", "R-02;t;livre;1;extra"]
        self.assertEqual(resumer(lignes)["invalides"], [1, 2], "Un robot vide ou un nombre de champs différent de 4 rend la ligne invalide.")

    def test_arrondi_du_total(self):
        """La distance totale est arrondie au centième une fois, à la fin."""
        lignes = ["R-05;t;livre;0.004"] * 2 + ["R-05;t;echec;0.004"]
        self.assertEqual(resumer(lignes)["robots"]["R-05"], {"livres": 2, "echecs": 1, "km": 0.01}, "Le total des distances est arrondi au centième.")

    def test_notation_scientifique(self):
        """Une distance écrite 1e-1 est un nombre valide."""
        self.assertEqual(resumer(["R-06;t;livre;1e-1"]), {"robots": {"R-06": {"livres": 1, "echecs": 0, "km": 0.1}}, "invalides": []}, "Une distance en notation scientifique, comme 1e-1, est un nombre valide.")

    def test_distance_infinie(self):
        """Une distance infinie n'est pas un nombre fini : ligne invalide."""
        self.assertEqual(resumer(["R-08;t;livre;inf", "R-08;t;echec;-inf"]), {"robots": {}, "invalides": [1, 2]}, "Une distance doit être un nombre fini.")
