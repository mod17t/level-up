import unittest

from demontage import demontage


def gain_de(valeurs, ordre):
    restantes = list(range(len(valeurs)))
    total = 0
    for p in ordre:
        i = restantes.index(p)
        gauche = valeurs[restantes[i - 1]] if i > 0 else 1
        droite = valeurs[restantes[i + 1]] if i + 1 < len(restantes) else 1
        total += gauche * valeurs[p] * droite
        restantes.pop(i)
    return total


class TestDemontage(unittest.TestCase):
    def test_exemple_du_ticket(self):
        """Quatre bornes : 167 pièces au mieux."""
        gain, ordre = demontage([3, 1, 5, 8])
        self.assertEqual(gain, 167)
        self.assertEqual(sorted(ordre), [0, 1, 2, 3])
        self.assertEqual(gain_de([3, 1, 5, 8], ordre), 167)

    def test_petites_lignes(self):
        """Une borne seule, et une ligne vide."""
        self.assertEqual(demontage([7]), (7, [0]))
        self.assertEqual(demontage([]), (0, []))


if __name__ == "__main__":
    unittest.main()
