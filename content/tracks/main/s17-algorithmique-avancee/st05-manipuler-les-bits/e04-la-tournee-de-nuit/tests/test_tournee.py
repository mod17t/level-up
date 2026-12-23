import unittest

from tournee import plus_courte_tournee


def longueur_de(distances, ordre):
    return sum(distances[a][b] for a, b in zip(ordre, ordre[1:] + ordre[:1]))


class TestTournee(unittest.TestCase):
    def test_quatre_arrets(self):
        """Quatre arrêts, distances symétriques."""
        distances = [[0, 2, 9, 10], [2, 0, 6, 4], [9, 6, 0, 3], [10, 4, 3, 0]]
        longueur, ordre = plus_courte_tournee(distances)
        self.assertEqual(longueur, 18)
        self.assertEqual(ordre[0], 0)
        self.assertEqual(sorted(ordre), [0, 1, 2, 3])
        self.assertEqual(longueur_de(distances, ordre), 18)

    def test_sens_uniques(self):
        """Trois arrêts : un sens est bien plus court que l'autre."""
        distances = [[0, 1, 50], [50, 0, 1], [1, 50, 0]]
        self.assertEqual(plus_courte_tournee(distances), (3, [0, 1, 2]))

    def test_un_seul_arret(self):
        """Le dépôt seul."""
        self.assertEqual(plus_courte_tournee([[0]]), (0, [0]))

    def test_onze_arrets(self):
        """Onze arrêts sur une ligne : aller jusqu'au bout et revenir."""
        distances = [[abs(a - b) for b in range(11)] for a in range(11)]
        longueur, ordre = plus_courte_tournee(distances)
        self.assertEqual(longueur, 20)
        self.assertEqual(longueur_de(distances, ordre), 20)
        self.assertEqual(sorted(ordre), list(range(11)))
