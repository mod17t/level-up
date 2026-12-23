import random
import unittest

from caisses import plus_grand_rectangle, portee


def portee_directe(hauteurs):
    resultat = []
    for i, h in enumerate(hauteurs):
        j = i
        while j >= 0 and hauteurs[j] <= h:
            j -= 1
        resultat.append(i - j)
    return resultat


def rectangle_direct(hauteurs):
    meilleur = 0
    for g in range(len(hauteurs)):
        bas = float("inf")
        for d in range(g, len(hauteurs)):
            bas = min(bas, hauteurs[d])
            meilleur = max(meilleur, bas * (d - g + 1))
    return meilleur


class TestCaissesCachees(unittest.TestCase):
    def test_une_colonne(self):
        """Une seule colonne, vide ou non."""
        self.assertEqual(portee([7]), [1])
        self.assertEqual(plus_grand_rectangle([7]), 7)
        self.assertEqual(plus_grand_rectangle([0]), 0)

    def test_colonnes_vides_au_milieu(self):
        """Une colonne vide coupe tout rectangle."""
        self.assertEqual(plus_grand_rectangle([4, 4, 0, 3, 3, 3]), 9)
        self.assertEqual(portee([4, 0, 3]), [1, 1, 2])

    def test_rectangle_bas_et_large(self):
        """Le meilleur rectangle n'est pas sous la plus haute colonne."""
        self.assertEqual(plus_grand_rectangle([1, 9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]), 12)

    def test_liste_non_modifiee(self):
        """La liste reçue reste intacte."""
        hauteurs = [2, 1, 5]
        portee(hauteurs)
        plus_grand_rectangle(hauteurs)
        self.assertEqual(hauteurs, [2, 1, 5])

    def test_cas_aleatoires(self):
        """Deux mille murs courts comparés au calcul direct."""
        rng = random.Random(1514)
        for _ in range(2000):
            hauteurs = [rng.randint(0, 6) for _ in range(rng.randint(0, 10))]
            self.assertEqual(portee(hauteurs), portee_directe(hauteurs), hauteurs)
            self.assertEqual(plus_grand_rectangle(hauteurs), rectangle_direct(hauteurs), hauteurs)

    def test_long_mur_decroissant(self):
        """Trente mille colonnes de plus en plus basses."""
        hauteurs = list(range(30_000, 0, -1))
        self.assertEqual(portee(hauteurs)[:3], [1, 1, 1])
        self.assertEqual(plus_grand_rectangle(hauteurs), 225_015_000)

    def test_long_mur_plat(self):
        """Trente mille colonnes de même hauteur."""
        hauteurs = [3] * 30_000
        self.assertEqual(portee(hauteurs)[-1], 30_000)
        self.assertEqual(plus_grand_rectangle(hauteurs), 90_000)

    def test_long_mur_en_dents_de_scie(self):
        """Une pente qui monte, avec une colonne basse toutes les deux colonnes."""
        hauteurs = [i if i % 2 else 1 for i in range(30_000)]
        self.assertEqual(portee(hauteurs)[-1], 30_000)
        self.assertEqual(plus_grand_rectangle(hauteurs), 30_000)
