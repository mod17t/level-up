import unittest

from tournees import preparer


def colis(ident, quartier, poids, priorite=1):
    return {"id": ident, "quartier": quartier, "poids": poids, "priorite": priorite}


class TestPreparer(unittest.TestCase):
    def test_exemple_du_ticket(self):
        """L'exemple du ticket."""
        resultat = preparer([colis("C-2", "Gare", 4.0, 1), colis("C-7", "Port", 30.0, 3), colis("C-1", "Gare", 2.5, 3)])
        self.assertEqual(resultat, {"quartiers": [{"quartier": "Gare", "colis": ["C-1", "C-2"], "poids": 6.5}], "trop_lourds": ["C-7"]})

    def test_ordre_des_quartiers(self):
        """Les quartiers les plus chargés d'abord."""
        resultat = preparer([colis("C-1", "Nord", 2.0), colis("C-2", "Gare", 9.0), colis("C-3", "Nord", 3.0)])
        self.assertEqual([q["quartier"] for q in resultat["quartiers"]], ["Gare", "Nord"])

    def test_ordre_des_colis(self):
        """Dans un quartier : priorité haute d'abord, puis identifiant."""
        resultat = preparer([colis("C-9", "Port", 1, 2), colis("C-3", "Port", 1, 1), colis("C-5", "Port", 1, 2)])
        self.assertEqual(resultat["quartiers"][0]["colis"], ["C-5", "C-9", "C-3"])

    def test_aucun_colis(self):
        """Aucun colis : deux listes vides."""
        self.assertEqual(preparer([]), {"quartiers": [], "trop_lourds": []})
