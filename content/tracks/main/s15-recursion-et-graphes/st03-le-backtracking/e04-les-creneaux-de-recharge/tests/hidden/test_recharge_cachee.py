import unittest

from recharge import affecter, nombre_d_affectations

CRENEAUX = ["22h", "23h", "00h", "01h", "02h"]


class TestRechargeCachee(unittest.TestCase):
    def test_conflit_dans_l_autre_sens(self):
        """Un conflit déclaré (R2, R1) vaut aussi pour R1 puis R2."""
        self.assertEqual(affecter(["R1", "R2"], CRENEAUX, {}, [("R2", "R1")]), {"R1": "22h", "R2": "00h"})

    def test_retour_en_arriere(self):
        """Le premier choix de R1 mène à une impasse : il faut revenir en arrière."""
        compatibles = {"R2": {"22h", "23h"}, "R3": {"22h"}}
        resultat = affecter(["R1", "R2", "R3"], CRENEAUX, compatibles, [])
        self.assertEqual(resultat, {"R1": "00h", "R2": "23h", "R3": "22h"})

    def test_conflits_en_chaine(self):
        """Plusieurs conflits à la fois."""
        conflits = [("R1", "R2"), ("R2", "R3"), ("R1", "R3")]
        self.assertEqual(affecter(["R1", "R2", "R3"], CRENEAUX, {}, conflits), {"R1": "22h", "R2": "00h", "R3": "02h"})
        self.assertEqual(nombre_d_affectations(["R1", "R2", "R3"], CRENEAUX, {}, conflits), 6)

    def test_creneaux_pas_voisins_dans_le_dict(self):
        """Les créneaux voisins sont ceux qui se suivent dans la liste, pas dans l'ordre alphabétique."""
        creneaux = ["23h", "00h", "01h"]
        self.assertEqual(affecter(["R1", "R2"], creneaux, {}, [("R1", "R2")]), {"R1": "23h", "R2": "01h"})

    def test_aucun_robot(self):
        """Aucun robot : une affectation vide, et une seule."""
        self.assertEqual(affecter([], CRENEAUX, {}, []), {})
        self.assertEqual(nombre_d_affectations([], CRENEAUX, {}, []), 1)

    def test_impossible_tardif(self):
        """L'impasse n'apparaît qu'au dernier robot."""
        robots = [f"R{i}" for i in range(1, 9)]
        creneaux = [f"c{i}" for i in range(8)]
        compatibles = {"R1": {"c0"}, "R8": {"c0"}}
        self.assertIsNone(affecter(robots, creneaux, compatibles, []))
        self.assertEqual(nombre_d_affectations(robots, creneaux, compatibles, []), 0)

    def test_nombre_avec_contraintes(self):
        """Le nombre d'affectations avec compatibilités et conflits."""
        robots = ["R1", "R2", "R3", "R4"]
        compatibles = {"R1": {"22h", "23h", "00h"}}
        self.assertEqual(nombre_d_affectations(robots, CRENEAUX, compatibles, [("R1", "R4")]), 42)

    def test_entrees_intactes(self):
        """Les données reçues ne sont pas modifiées."""
        compatibles = {"R1": {"22h"}}
        conflits = [("R1", "R2")]
        affecter(["R1", "R2"], CRENEAUX, compatibles, conflits)
        self.assertEqual(compatibles, {"R1": {"22h"}})
        self.assertEqual(conflits, [("R1", "R2")])
