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


class TestPavage(unittest.TestCase):
    def test_zone_de_deux(self):
        """Une zone 2 × 2 : une seule dalle."""
        self.assertEqual(paver(1, 0, 0), [[0, 1], [1, 1]])

    def test_zone_de_quatre(self):
        """Une zone 4 × 4 avec le poteau en (3, 1)."""
        self.assertTrue(pavage_valable(paver(2, 3, 1), 2, 3, 1))

    def test_une_seule_case(self):
        """n = 0 : la zone est le poteau."""
        self.assertEqual(paver(0, 0, 0), [[0]])


if __name__ == "__main__":
    unittest.main()
