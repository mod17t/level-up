import itertools
import random
import unittest

from soute import chargement_double, reassort


def exhaustif_double(colis, poids_max, volume_max):
    meilleur = 0
    for taille in range(len(colis) + 1):
        for choix in itertools.combinations(colis, taille):
            if sum(c[1] for c in choix) <= poids_max and sum(c[2] for c in choix) <= volume_max:
                meilleur = max(meilleur, sum(c[3] for c in choix))
    return meilleur


def reference_reassort(modeles, capacite):
    meilleur = [0] * (capacite + 1)
    for c in range(1, capacite + 1):
        meilleur[c] = max([0] + [v + meilleur[c - p] for _, p, v in modeles if p <= c])
    return meilleur[capacite]


class TestSouteCachee(unittest.TestCase):
    def verifier_double(self, colis, poids_max, volume_max, resultat, attendu):
        valeur, noms = resultat
        self.assertEqual(valeur, attendu)
        fiche = {c[0]: c for c in colis}
        self.assertEqual(noms, [c[0] for c in colis if c[0] in noms], "Les noms doivent être uniques et dans l'ordre de la liste.")
        self.assertLessEqual(sum(fiche[n][1] for n in noms), poids_max, "Le chargement dépasse le poids.")
        self.assertLessEqual(sum(fiche[n][2] for n in noms), volume_max, "Le chargement dépasse le volume.")
        self.assertEqual(sum(fiche[n][3] for n in noms), valeur, "La valeur annoncée ne correspond pas aux colis.")

    def verifier_reassort(self, modeles, capacite, resultat, attendu):
        valeur, quantites = resultat
        self.assertEqual(valeur, attendu)
        fiche = {m[0]: m for m in modeles}
        self.assertTrue(all(isinstance(q, int) and q > 0 for q in quantites.values()), "Seules les quantités positives figurent dans le dict.")
        self.assertLessEqual(sum(fiche[n][1] * q for n, q in quantites.items()), capacite, "Le réassort dépasse la capacité.")
        self.assertEqual(sum(fiche[n][2] * q for n, q in quantites.items()), valeur, "La valeur annoncée ne correspond pas aux quantités.")

    def test_petits_cas_au_hasard(self):
        """Deux cents petits cas comparés à une référence."""
        for graine in range(200):
            tirage = random.Random(graine)
            colis = [(f"K{i}", tirage.randint(1, 10), tirage.randint(1, 10), tirage.randint(0, 20)) for i in range(tirage.randint(0, 7))]
            poids_max, volume_max = tirage.randint(0, 25), tirage.randint(0, 25)
            self.verifier_double(colis, poids_max, volume_max, chargement_double(colis, poids_max, volume_max),
                                 exhaustif_double(colis, poids_max, volume_max))
            modeles = [(f"M{i}", tirage.randint(1, 12), tirage.randint(0, 30)) for i in range(tirage.randint(0, 5))]
            capacite = tirage.randint(0, 60)
            self.verifier_reassort(modeles, capacite, reassort(modeles, capacite), reference_reassort(modeles, capacite))

    def test_le_volume_decide(self):
        """Assez de poids pour tout, mais pas de volume."""
        self.assertEqual(chargement_double([("A", 1, 9, 5), ("B", 1, 5, 4), ("C", 1, 5, 4)], 100, 10), (8, ["B", "C"]))

    def test_reassort_grand(self):
        """30 modèles et 10 000 unités de capacité."""
        tirage = random.Random(8)
        modeles = [(f"T{i}", tirage.randint(7, 97), tirage.randint(1, 200)) for i in range(30)]
        self.verifier_reassort(modeles, 10000, reassort(modeles, 10000), 199980)

    def test_reassort_mixte(self):
        """La meilleure combinaison mélange plusieurs modèles."""
        self.assertEqual(reassort([("a", 5, 11), ("b", 3, 6)], 11), (23, {"a": 1, "b": 2}))

    def test_entrees_intactes(self):
        """Les listes reçues ne sont pas modifiées."""
        colis = [("A", 6, 2, 30), ("B", 5, 4, 24)]
        modeles = [("petit", 3, 4), ("moyen", 5, 7)]
        chargement_double(colis, 10, 8)
        reassort(modeles, 10)
        self.assertEqual(colis, [("A", 6, 2, 30), ("B", 5, 4, 24)])
        self.assertEqual(modeles, [("petit", 3, 4), ("moyen", 5, 7)])
