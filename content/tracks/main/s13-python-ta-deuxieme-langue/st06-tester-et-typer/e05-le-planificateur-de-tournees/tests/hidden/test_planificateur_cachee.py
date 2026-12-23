import unittest

from planificateur import Colis, Robot, planifier


def robot(ident, zones, capacite=50, batterie=100):
    return Robot(ident, frozenset(zones.split()), capacite, batterie)


def colis(ident, zone="nord", poids=1, distance=1, urgent=False):
    return Colis(ident, zone, poids, distance, urgent)


class TestPlanificateurCache(unittest.TestCase):
    def test_capacite_cumulee(self):
        """La capacité restante diminue à chaque colis."""
        robots = [robot("R1", "nord", capacite=10), robot("R2", "nord", capacite=5)]
        plan = planifier(robots, [colis("A", poids=6), colis("B", poids=5)])
        self.assertEqual(plan.affectations, {"R1": ["A"], "R2": ["B"]})

    def test_batterie_cumulee(self):
        """La batterie restante diminue à chaque colis, jusqu'à la réserve pile."""
        plan = planifier(
            [robot("R1", "nord", capacite=100, batterie=40)],
            [colis("A", poids=3, distance=5), colis("B", poids=2, distance=5), colis("C", poids=1, distance=1)],
        )
        self.assertEqual(plan.affectations, {"R1": ["A", "B"]})
        self.assertEqual(plan.a_quai, {"C": "batterie insuffisante"})

    def test_priorite_des_raisons(self):
        """La première raison qui s'applique, en regardant les robots de la zone."""
        robots = [robot("R1", "nord", capacite=2), robot("R2", "nord", capacite=20, batterie=12)]
        self.assertEqual(planifier(robots, [colis("C1", poids=5)]).a_quai, {"C1": "batterie insuffisante"})
        robots = [robot("R1", "nord", capacite=2), robot("R2", "sud", capacite=50)]
        self.assertEqual(planifier(robots, [colis("C1", poids=5)]).a_quai, {"C1": "trop lourd"})

    def test_egalite_de_poids(self):
        """À poids égal, l'identifiant croissant."""
        plan = planifier([robot("R1", "nord", capacite=5)], [colis("B", poids=5), colis("A", poids=5)])
        self.assertEqual(plan.affectations, {"R1": ["A"]})
        self.assertEqual(plan.a_quai, {"B": "trop lourd"})

    def test_ordre_des_colis_a_quai(self):
        """Les colis à quai, dans l'ordre de traitement."""
        plan = planifier([], [colis("X", zone="est", poids=1), colis("Y", zone="ouest", poids=3), colis("Z", zone="est", poids=2, urgent=True)])
        self.assertEqual(list(plan.a_quai), ["Z", "Y", "X"])
        self.assertEqual(set(plan.a_quai.values()), {"zone non desservie"})

    def test_choix_du_robot_le_moins_charge(self):
        """Le nombre de colis départage avant la batterie restante."""
        robots = [robot("A", "nord", batterie=100), robot("B", "nord", batterie=90)]
        plan = planifier(robots, [colis("C1"), colis("C2"), colis("C3")])
        self.assertEqual(plan.affectations, {"A": ["C1", "C3"], "B": ["C2"]}, "Le colis va d'abord au robot qui a le moins de colis, la batterie ne départage qu'à égalité.")

    def test_choix_sur_la_batterie_restante(self):
        """À nombre de colis égal, la batterie restante départage, pas la batterie de départ."""
        robots = [robot("A", "nord", batterie=100), robot("B", "nord", batterie=99)]
        plan = planifier(robots, [colis("C1", poids=3, distance=5), colis("C2", poids=2), colis("C3")])
        self.assertEqual(plan.affectations, {"A": ["C1"], "B": ["C2", "C3"]}, "À nombre de colis égal, le colis va au robot qui a le plus de batterie restante.")

    def test_distance_nulle(self):
        """Une distance nulle est permise."""
        plan = planifier([robot("R1", "nord")], [colis("C1", distance=0)])
        self.assertEqual(plan.affectations, {"R1": ["C1"]}, "Seule une distance négative est refusée à la création d'un colis.")

    def test_identifiants_en_double(self):
        """Deux robots avec le même identifiant sont refusés."""
        with self.assertRaises(ValueError):
            planifier([robot("R1", "nord"), robot("R1", "sud")], [])

    def test_sans_colis(self):
        """Sans colis, un plan vide pour chaque robot."""
        plan = planifier((robot("R1", "nord"), robot("R2", "sud")), ())
        self.assertEqual(plan.affectations, {"R1": [], "R2": []})
        self.assertEqual(plan.a_quai, {})

    def test_generateur_de_robots(self):
        """Un générateur de robots sert pour tous les colis, pas seulement le premier."""
        robots = (robot(f"R{i}", "nord sud", capacite=10) for i in (1, 2))
        plan = planifier(robots, [colis(f"C{i}", zone="sud", poids=i) for i in (1, 2, 3, 4)])
        self.assertEqual(plan.affectations, {"R1": ["C4", "C2"], "R2": ["C3", "C1"]})

    def test_entrees_intactes(self):
        """La liste de colis reçue garde son ordre."""
        recus = [colis("C1", poids=1), colis("C2", poids=9), colis("C3", poids=5)]
        planifier([robot("R1", "nord")], recus)
        self.assertEqual([c.ident for c in recus], ["C1", "C2", "C3"])

    def test_plans_independants(self):
        """Deux plans ne partagent rien."""
        premier = planifier([robot("R1", "est")], [colis("C1")])
        second = planifier([robot("R1", "est")], [colis("C2")])
        self.assertEqual(premier.a_quai, {"C1": "zone non desservie"})
        self.assertEqual(second.a_quai, {"C2": "zone non desservie"})
