import itertools
import random
import unittest

from missions import missions_rentables


def exhaustif(missions):
    meilleur = 0
    for taille in range(len(missions) + 1):
        for choix in itertools.combinations(missions, taille):
            ordre = sorted(choix, key=lambda m: m[1])
            if all(a[2] <= b[1] for a, b in zip(ordre, ordre[1:])):
                meilleur = max(meilleur, sum(m[3] for m in choix))
    return meilleur


class TestMissionsCachees(unittest.TestCase):
    def verifier(self, missions, resultat, attendu):
        valeur, noms = resultat
        self.assertEqual(valeur, attendu)
        fiche = {m[0]: m for m in missions}
        self.assertEqual(len(set(noms)), len(noms), "Une mission ne peut être gardée qu'une fois.")
        gardees = [fiche[nom] for nom in noms]
        self.assertEqual([m[1] for m in gardees], sorted(m[1] for m in gardees), "Les missions doivent être rangées par heure de début.")
        for avant, apres in zip(gardees, gardees[1:]):
            self.assertLessEqual(avant[2], apres[1], "Deux missions gardées se chevauchent.")
        self.assertEqual(sum(m[3] for m in gardees), valeur, "La valeur annoncée ne correspond pas aux missions.")

    def test_petites_nuits_au_hasard(self):
        """Quatre cents petites nuits comparées à l'essai de tous les ensembles."""
        for graine in range(400):
            tirage = random.Random(graine)
            missions = []
            for k in range(tirage.randint(0, 8)):
                debut = tirage.randint(0, 20)
                missions.append((f"M{k}", debut, debut + tirage.randint(1, 8), tirage.randint(0, 30)))
            self.verifier(missions, missions_rentables(missions), exhaustif(missions))

    def test_autre_grande_nuit(self):
        """Une autre nuit de 10 000 missions."""
        tirage = random.Random(22)
        missions = []
        for k in range(10000):
            debut = tirage.randint(0, 200000)
            missions.append((f"M{k:05d}", debut, debut + tirage.randint(1, 300), tirage.randint(1, 100)))
        self.verifier(missions, missions_rentables(missions), 129754)

    def test_missions_identiques(self):
        """Deux missions aux mêmes horaires : une seule peut être gardée."""
        valeur, noms = missions_rentables([("a", 1, 5, 7), ("b", 1, 5, 9)])
        self.assertEqual((valeur, noms), (9, ["b"]))

    def test_entree_intacte(self):
        """La liste des missions n'est pas modifiée."""
        missions = [("b", 5, 9, 4), ("a", 0, 5, 3)]
        missions_rentables(missions)
        self.assertEqual(missions, [("b", 5, 9, 4), ("a", 0, 5, 3)])
