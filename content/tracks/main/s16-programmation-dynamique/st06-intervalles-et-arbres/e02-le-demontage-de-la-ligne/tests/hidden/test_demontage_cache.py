import itertools
import random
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


def meilleur_gain(valeurs):
    return max(gain_de(valeurs, ordre) for ordre in itertools.permutations(range(len(valeurs))))


class TestDemontageCache(unittest.TestCase):
    def verifier(self, valeurs, attendu):
        copie = list(valeurs)
        gain, ordre = demontage(valeurs)
        self.assertEqual(valeurs, copie, "la liste reçue a été modifiée")
        self.assertEqual(sorted(ordre), list(range(len(valeurs))), "l'ordre doit citer chaque position d'origine une fois")
        self.assertEqual(gain_de(valeurs, ordre), gain, "l'ordre renvoyé ne rapporte pas le gain annoncé")
        self.assertEqual(gain, attendu, "le gain n'est pas le plus grand possible")

    def test_deux_bornes(self):
        """Deux bornes : démonter d'abord la moins précieuse."""
        self.verifier([2, 9], 2 * 9 + 9)

    def test_comparaison_exhaustive(self):
        """De petites lignes tirées au hasard, comparées à l'essai de tous les ordres."""
        rng = random.Random(1462)
        for _ in range(150):
            valeurs = [rng.randint(1, 9) for _ in range(rng.randint(0, 6))]
            self.verifier(valeurs, meilleur_gain(valeurs))

    def test_valeurs_egales(self):
        """Sept bornes de même valeur : aucun ordre n'est évident."""
        self.verifier([3] * 7, meilleur_gain([3] * 7))

    def test_grande_ligne(self):
        """Trois cents bornes."""
        rng = random.Random(1463)
        valeurs = [rng.randint(1, 100) for _ in range(300)]
        gain, ordre = demontage(valeurs)
        self.assertEqual(sorted(ordre), list(range(300)), "l'ordre doit citer chaque position d'origine une fois")
        self.assertEqual(gain_de(valeurs, ordre), gain, "l'ordre renvoyé ne rapporte pas le gain annoncé")
        self.assertEqual(gain, REFERENCE, "le gain n'est pas le plus grand possible")


REFERENCE = 111090607

if __name__ == "__main__":
    unittest.main()
