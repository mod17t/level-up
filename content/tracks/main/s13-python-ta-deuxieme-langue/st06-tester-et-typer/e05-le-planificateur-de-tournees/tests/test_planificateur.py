import unittest
from typing import get_type_hints

from planificateur import Colis, Plan, Robot, planifier


def robot(ident, zones, capacite=50, batterie=100):
    return Robot(ident, frozenset(zones.split()), capacite, batterie)


def colis(ident, zone="nord", poids=1, distance=1, urgent=False):
    return Colis(ident, zone, poids, distance, urgent)


class TestPlanificateur(unittest.TestCase):
    def test_un_colis(self):
        """Un robot de la zone prend le colis."""
        plan = planifier([robot("R1", "nord")], [colis("C1", poids=5, distance=4)])
        self.assertEqual(plan.affectations, {"R1": ["C1"]})
        self.assertEqual(plan.a_quai, {})

    def test_tous_les_robots(self):
        """Chaque robot figure dans le plan, même sans colis, dans l'ordre donné."""
        plan = planifier([robot("R2", "sud"), robot("R1", "nord")], [colis("C1")])
        self.assertEqual(list(plan.affectations.items()), [("R2", []), ("R1", ["C1"])])

    def test_les_trois_raisons(self):
        """Zone non desservie, trop lourd, batterie insuffisante."""
        robots = [robot("R1", "nord", capacite=10, batterie=30)]
        cas = [
            (colis("C1", zone="est"), "zone non desservie"),
            (colis("C2", poids=12), "trop lourd"),
            (colis("C3", poids=5, distance=10), "batterie insuffisante"),
        ]
        for c, raison in cas:
            with self.subTest(colis=c.ident):
                self.assertEqual(planifier(robots, [c]).a_quai, {c.ident: raison})

    def test_reserve_pile(self):
        """Revenir avec exactement la réserve est accepté."""
        plan = planifier([robot("R1", "nord", batterie=40)], [colis("C1", distance=10)])
        self.assertEqual(plan.affectations, {"R1": ["C1"]})

    def test_urgents_d_abord(self):
        """Un colis urgent passe avant un colis plus lourd."""
        plan = planifier([robot("R1", "nord", capacite=10)], [colis("C1", poids=8), colis("C2", poids=4, urgent=True)])
        self.assertEqual(plan.affectations, {"R1": ["C2"]})
        self.assertEqual(plan.a_quai, {"C1": "trop lourd"})

    def test_plus_lourds_d_abord(self):
        """Parmi les colis non urgents, les plus lourds d'abord."""
        plan = planifier([robot("R1", "nord", capacite=10)], [colis("C1", poids=3), colis("C2", poids=9)])
        self.assertEqual(plan.affectations, {"R1": ["C2"]})
        self.assertEqual(plan.a_quai, {"C1": "trop lourd"})

    def test_choix_du_robot(self):
        """Le moins de colis, puis le plus de batterie restante, puis le plus petit identifiant."""
        robots = [robot("R2", "nord"), robot("R1", "nord")]
        plan = planifier(robots, [colis("C1", poids=5), colis("C2", poids=4), colis("C3", poids=3)])
        self.assertEqual(plan.affectations, {"R2": ["C2"], "R1": ["C1", "C3"]})
        plan = planifier([robot("R1", "nord", batterie=60), robot("R2", "nord", batterie=90)], [colis("C1")])
        self.assertEqual(plan.affectations, {"R1": [], "R2": ["C1"]})

    def test_donnees_impossibles(self):
        """Batterie hors de [0, 100], capacité nulle, poids nul, distance négative."""
        creations = {
            "batterie 101": lambda: robot("R1", "nord", batterie=101),
            "batterie -1": lambda: robot("R1", "nord", batterie=-1),
            "capacité 0": lambda: robot("R1", "nord", capacite=0),
            "poids 0": lambda: colis("C1", poids=0),
            "distance -1": lambda: colis("C1", distance=-1),
        }
        for nom, creer in creations.items():
            with self.subTest(cas=nom):
                with self.assertRaises(ValueError):
                    creer()

    def test_contrat_annote(self):
        """planifier est annotée : ses deux paramètres et son retour."""
        hints = get_type_hints(planifier)
        self.assertIn("robots", hints)
        self.assertIn("colis", hints)
        self.assertIs(hints.get("return"), Plan)

    def test_generateurs(self):
        """Des générateurs en entrée conviennent."""
        robots = (robot(f"R{i}", "nord") for i in (1, 2))
        plan = planifier(robots, (colis(f"C{i}") for i in (1, 2, 3)))
        self.assertEqual(plan.affectations, {"R1": ["C1", "C3"], "R2": ["C2"]})
