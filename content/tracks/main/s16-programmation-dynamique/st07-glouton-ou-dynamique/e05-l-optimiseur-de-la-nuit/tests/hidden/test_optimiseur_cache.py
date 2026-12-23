import random
import unittest
from collections import deque

from optimiseur import premier_contre_exemple, rendre_jetons, tournees_equilibrees


def jetons_par_largeur(montant, valeurs):
    distance = {0: 0}
    file = deque([0])
    while file:
        somme = file.popleft()
        if somme == montant:
            return distance[somme]
        for valeur in valeurs:
            if somme + valeur <= montant and somme + valeur not in distance:
                distance[somme + valeur] = distance[somme] + 1
                file.append(somme + valeur)
    return None


def glouton(montant, valeurs):
    nombre = 0
    for valeur in sorted(set(valeurs), reverse=True):
        nombre += montant // valeur
        montant %= valeur
    return nombre if montant == 0 else None


def decoupages(demandes, capacite):
    n = len(demandes)
    meilleur = None
    for masque in range(1 << max(n - 1, 0)):
        bornes = [0] + [i + 1 for i in range(n - 1) if masque >> i & 1] + [n]
        groupes = [demandes[a:b] for a, b in zip(bornes, bornes[1:])] if n else []
        if any(sum(g) > capacite for g in groupes):
            continue
        penalite = sum((capacite - sum(g)) ** 2 for g in groupes)
        meilleur = penalite if meilleur is None else min(meilleur, penalite)
    return meilleur


class TestOptimiseurCache(unittest.TestCase):
    def test_jetons_au_hasard(self):
        """Trois cents petits paiements comparés à une recherche en largeur."""
        for graine in range(300):
            tirage = random.Random(graine)
            valeurs = tirage.sample(range(1, 15), tirage.randint(1, 4))
            montant = tirage.randint(0, 60)
            attendu = jetons_par_largeur(montant, valeurs)
            jetons = rendre_jetons(montant, valeurs)
            if attendu is None:
                self.assertIsNone(jetons, "Ce montant ne peut pas être payé.")
                continue
            self.assertIsNotNone(jetons, "Ce montant peut être payé.")
            self.assertTrue(all(v in valeurs and q > 0 for v, q in jetons.items()), "Seuls des jetons existants, en quantité positive.")
            self.assertEqual(sum(v * q for v, q in jetons.items()), montant, "Les jetons ne paient pas exactement le montant.")
            self.assertEqual(sum(jetons.values()), attendu, "Ce n'est pas le plus petit nombre de jetons.")

    def test_contre_exemples_au_hasard(self):
        """Deux cents systèmes de jetons comparés montant par montant."""
        for graine in range(200):
            tirage = random.Random(graine)
            valeurs = tirage.sample(range(1, 20), tirage.randint(1, 4))
            attendu = None
            for montant in range(1, 61):
                minimum = jetons_par_largeur(montant, valeurs)
                if minimum is not None and glouton(montant, valeurs) != minimum:
                    attendu = montant
                    break
            self.assertEqual(premier_contre_exemple(valeurs, 60), attendu)

    def test_grands_contre_exemples(self):
        """Des limites de 20 000."""
        self.assertEqual(premier_contre_exemple([1, 7, 13, 29, 31, 97], 20000), 36)
        self.assertIsNone(premier_contre_exemple([1, 2, 5, 10, 20, 50, 100, 200], 20000))
        self.assertEqual(premier_contre_exemple([1, 5, 12, 25], 100), 15)

    def test_tournees_au_hasard(self):
        """Trois cents petites listes comparées à tous les découpages."""
        for graine in range(300):
            tirage = random.Random(graine)
            capacite = tirage.randint(5, 20)
            demandes = [tirage.randint(1, capacite) for _ in range(tirage.randint(0, 9))]
            penalite, tournees = tournees_equilibrees(demandes, capacite)
            self.assertEqual(penalite, decoupages(demandes, capacite))
            self.assertEqual([d for t in tournees for d in t], demandes, "Les tournées doivent reprendre les demandes dans l'ordre.")
            self.assertTrue(all(t and sum(t) <= capacite for t in tournees), "Une tournée est vide ou dépasse la capacité.")
            self.assertEqual(sum((capacite - sum(t)) ** 2 for t in tournees), penalite, "La pénalité annoncée ne correspond pas aux tournées.")

    def test_demande_invalide(self):
        """Une demande nulle ou négative."""
        with self.assertRaises(ValueError):
            tournees_equilibrees([3, 0, 2], 10)

    def test_entrees_intactes(self):
        """Les listes reçues ne sont pas modifiées."""
        valeurs, demandes = [6, 1, 4], [3, 2, 2, 5]
        rendre_jetons(8, valeurs)
        premier_contre_exemple(valeurs, 20)
        tournees_equilibrees(demandes, 6)
        self.assertEqual((valeurs, demandes), ([6, 1, 4], [3, 2, 2, 5]))
