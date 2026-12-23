import random
import unittest

from pavage import paver


def pavage_valable(zone, n, ligne, colonne):
    taille = 1 << n
    if len(zone) != taille or any(len(r) != taille for r in zone):
        return False
    if zone[ligne][colonne] != 0:
        return False
    cases = {}
    for i in range(taille):
        for j in range(taille):
            if (i, j) != (ligne, colonne):
                if zone[i][j] <= 0:
                    return False
                cases.setdefault(zone[i][j], []).append((i, j))
    if sorted(cases) != list(range(1, len(cases) + 1)):
        return False
    for groupe in cases.values():
        if len(groupe) != 3:
            return False
        lignes = {i for i, _ in groupe}
        colonnes = {j for _, j in groupe}
        if len(lignes) != 2 or len(colonnes) != 2 or max(lignes) - min(lignes) != 1 or max(colonnes) - min(colonnes) != 1:
            return False
    return True


class TestPavageCache(unittest.TestCase):
    def test_toutes_les_positions_en_huit(self):
        """Une zone 8 × 8, le poteau sur chacune des 64 cases."""
        for i in range(8):
            for j in range(8):
                self.assertTrue(pavage_valable(paver(3, i, j), 3, i, j), (i, j))

    def test_grande_zone(self):
        """128 × 128, poteaux tirés au hasard et dans les coins."""
        rng = random.Random(1113)
        for i, j in [(0, 0), (127, 127), (0, 127), (rng.randrange(128), rng.randrange(128))]:
            zone = paver(7, i, j)
            self.assertTrue(pavage_valable(zone, 7, i, j), (i, j))
            self.assertEqual(max(max(r) for r in zone), (4 ** 7 - 1) // 3)


if __name__ == "__main__":
    unittest.main()
