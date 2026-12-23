import random
import unittest
from itertools import combinations

from missions import meilleure_prime


def reference(missions):
    meilleur = 0
    for k in range(len(missions) + 1):
        for choix in combinations(sorted(missions, key=lambda m: m[0]), k):
            if all(choix[i][1] <= choix[i + 1][0] for i in range(len(choix) - 1)):
                meilleur = max(meilleur, sum(p for _, _, p in choix))
    return meilleur


class TestMissionsCachee(unittest.TestCase):
    def test_une_grosse_prime(self):
        """Une seule mission peut valoir mieux que plusieurs petites."""
        self.assertEqual(meilleure_prime([(0, 100, 500), (0, 10, 30), (10, 20, 30), (20, 30, 30)]), 500)

    def test_bout_a_bout(self):
        """Des missions bout à bout s'enchaînent."""
        self.assertEqual(meilleure_prime([(20, 30, 5), (0, 10, 5), (10, 20, 5)]), 15)

    def test_meme_fin(self):
        """Plusieurs missions qui finissent en même temps."""
        self.assertEqual(meilleure_prime([(0, 50, 10), (40, 50, 25), (10, 50, 20), (50, 60, 1)]), 26)

    def test_comparaison(self):
        """Comparaison avec la recherche exhaustive."""
        aleatoire = random.Random(21)
        for _ in range(80):
            missions = []
            for _ in range(aleatoire.randint(0, 9)):
                debut = aleatoire.randint(0, 40)
                missions.append((debut, debut + aleatoire.randint(1, 15), aleatoire.randint(1, 30)))
            self.assertEqual(meilleure_prime(missions), reference(missions), f"missions {missions}")

    def test_volume(self):
        """20 000 missions."""
        aleatoire = random.Random(5)
        missions = [(i * 10, i * 10 + 10, 1) for i in range(10_000)]
        missions += [(d, d + aleatoire.randint(11, 500), aleatoire.randint(1, 2)) for d in (aleatoire.randint(0, 99_000) for _ in range(10_000))]
        self.assertGreaterEqual(meilleure_prime(missions), 10_000)
        self.assertEqual(meilleure_prime([(i * 10, i * 10 + 10, 3) for i in range(20_000)]), 60_000)

    def test_volume_chevauchements(self):
        """20 000 missions qui se chevauchent toutes."""
        self.assertEqual(meilleure_prime([(i, 1_000_000 + i, 1) for i in range(20_000)]), 1)


if __name__ == "__main__":
    unittest.main()
