import unittest

from tournees import preparer


def colis(ident, quartier, poids, priorite=1):
    return {"id": ident, "quartier": quartier, "poids": poids, "priorite": priorite}


class TestPreparerLimites(unittest.TestCase):
    def test_vingt_cinq_kg_pile(self):
        """25 kg exactement part en robot."""
        resultat = preparer([colis("C-1", "Gare", 25.0), colis("C-2", "Gare", 25.01)])
        self.assertEqual(resultat, {"quartiers": [{"quartier": "Gare", "colis": ["C-1"], "poids": 25.0}], "trop_lourds": ["C-2"]}, "Un colis de 25 kg exactement est transportable.")

    def test_quartier_sans_colis_transportable(self):
        """Un quartier dont tous les colis sont trop lourds n'apparaît pas."""
        resultat = preparer([colis("C-8", "Port", 40.0), colis("C-4", "Port", 26.0), colis("C-1", "Gare", 1.0)])
        self.assertEqual([q["quartier"] for q in resultat["quartiers"]], ["Gare"], "Un quartier sans colis transportable n'apparaît pas.")
        self.assertEqual(resultat["trop_lourds"], ["C-4", "C-8"], "Les colis trop lourds sont triés par identifiant.")

    def test_egalite_de_poids(self):
        """À poids égal, les quartiers sont rangés par nom."""
        resultat = preparer([colis("C-1", "Port", 3.0), colis("C-2", "Centre", 1.0), colis("C-3", "Centre", 2.0)])
        self.assertEqual([q["quartier"] for q in resultat["quartiers"]], ["Centre", "Port"], "À poids égal, les quartiers sont rangés par nom.")

    def test_egalite_apres_arrondi(self):
        """Deux quartiers affichés au même poids sont rangés par nom."""
        resultat = preparer([colis("C-1", "Port", 1.004), colis("C-2", "Centre", 1.0)])
        self.assertEqual([q["quartier"] for q in resultat["quartiers"]], ["Centre", "Port"], "Le tri se fait sur le poids affiché : deux quartiers au même poids arrondi sont rangés par nom.")

    def test_casse_des_quartiers(self):
        """Gare et gare sont deux quartiers différents."""
        resultat = preparer([colis("C-1", "Gare", 1.0), colis("C-2", "gare", 2.0)])
        self.assertEqual([q["quartier"] for q in resultat["quartiers"]], ["gare", "Gare"], "Les noms de quartiers sont comparés tels quels.")

    def test_arrondi_du_poids(self):
        """Le poids est arrondi au centième sur le total."""
        resultat = preparer([colis(f"C-{i}", "Gare", 0.004) for i in range(3)])
        self.assertEqual(resultat["quartiers"][0]["poids"], 0.01, "Le poids total est additionné puis arrondi une fois.")

    def test_priorites_et_identifiants(self):
        """Ordre complet dans un quartier chargé."""
        lot = [colis("C-12", "Nord", 1, 1), colis("C-03", "Nord", 1, 3), colis("C-10", "Nord", 1, 3), colis("C-07", "Nord", 1, 2)]
        self.assertEqual(preparer(lot)["quartiers"][0]["colis"], ["C-03", "C-10", "C-07", "C-12"], "Priorité décroissante, puis identifiant croissant.")
