import itertools
import random
import unittest

from chargement import chargement, chargement_exact


def exhaustif(colis, capacite, exact):
    meilleur = None
    for taille in range(len(colis) + 1):
        for choix in itertools.combinations(colis, taille):
            poids = sum(p for _, p, _ in choix)
            if poids > capacite or (exact and poids != capacite):
                continue
            valeur = sum(v for _, _, v in choix)
            if meilleur is None or valeur > meilleur:
                meilleur = valeur
    return meilleur


class TestChargementCache(unittest.TestCase):
    def verifier(self, colis, capacite, resultat, valeur, exact):
        if valeur is None:
            self.assertIsNone(resultat, "Aucun chargement ne remplit exactement la soute.")
            return
        self.assertIsNotNone(resultat, "Un chargement existe.")
        total, noms = resultat
        self.assertEqual(total, valeur)
        fiche = {nom: (poids, val) for nom, poids, val in colis}
        self.assertEqual(noms, [nom for nom, _, _ in colis if nom in noms], "Les noms doivent être uniques et dans l'ordre de la liste.")
        poids = sum(fiche[nom][0] for nom in noms)
        if exact:
            self.assertEqual(poids, capacite, "Le chargement doit peser exactement la capacité.")
        else:
            self.assertLessEqual(poids, capacite, "Le chargement dépasse la capacité.")
        self.assertEqual(sum(fiche[nom][1] for nom in noms), valeur, "La valeur annoncée ne correspond pas aux colis.")

    def test_petites_soutes_au_hasard(self):
        """Trois cents petits cas comparés à l'essai de tous les sous-ensembles."""
        for graine in range(300):
            tirage = random.Random(graine)
            colis = [(f"K{i}", tirage.randint(1, 12), tirage.randint(0, 20)) for i in range(tirage.randint(0, 8))]
            capacite = tirage.randint(0, 30)
            self.verifier(colis, capacite, chargement(colis, capacite), exhaustif(colis, capacite, False), False)
            self.verifier(colis, capacite, chargement_exact(colis, capacite), exhaustif(colis, capacite, True), True)

    def test_aucun_colis(self):
        """Aucun colis : rien à charger."""
        self.assertEqual(chargement([], 10), (0, []))
        self.assertIsNone(chargement_exact([], 10))

    def test_valeurs_nulles(self):
        """Un colis sans valeur peut servir à remplir exactement."""
        self.assertEqual(chargement_exact([("A", 4, 9), ("Z", 1, 0)], 5), (9, ["A", "Z"]))

    def test_entree_intacte(self):
        """La liste de colis n'est pas modifiée."""
        colis = [("A", 6, 30), ("B", 5, 24)]
        chargement(colis, 10)
        chargement_exact(colis, 11)
        self.assertEqual(colis, [("A", 6, 30), ("B", 5, 24)])
