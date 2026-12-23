import random
import unittest

from alignement import aligner, meilleure_adresse


def reference(a, b, couts):
    precedente = [j * couts["inserer"] for j in range(len(b) + 1)]
    for i in range(1, len(a) + 1):
        courante = [i * couts["supprimer"]] + [0] * len(b)
        for j in range(1, len(b) + 1):
            courante[j] = min(precedente[j - 1] + (0 if a[i - 1] == b[j - 1] else couts["remplacer"]),
                              precedente[j] + couts["supprimer"], courante[j - 1] + couts["inserer"])
        precedente = courante
    return precedente[len(b)]


class TestAlignementCache(unittest.TestCase):
    def verifier(self, a, b, couts, resultat):
        cout, haut, bas = resultat
        self.assertEqual(cout, reference(a, b, couts), "Le coût n'est pas minimal.")
        self.assertEqual(len(haut), len(bas), "Les deux lignes doivent avoir la même longueur.")
        self.assertEqual(haut.replace("-", ""), a, "La première ligne, sans ses tirets, doit redonner la saisie.")
        self.assertEqual(bas.replace("-", ""), b, "La seconde ligne, sans ses tirets, doit redonner l'adresse.")
        total = 0
        for x, y in zip(haut, bas):
            self.assertFalse(x == "-" and y == "-", "Une colonne ne peut pas contenir deux tirets.")
            total += couts["inserer"] if x == "-" else couts["supprimer"] if y == "-" else 0 if x == y else couts["remplacer"]
        self.assertEqual(total, cout, "Le coût annoncé ne correspond pas à l'alignement.")

    def test_petits_cas_au_hasard(self):
        """Quatre cents petits cas avec des coûts variés."""
        for graine in range(400):
            tirage = random.Random(graine)
            a = "".join(tirage.choice("abc") for _ in range(tirage.randint(0, 7)))
            b = "".join(tirage.choice("abc") for _ in range(tirage.randint(0, 7)))
            couts = {"inserer": tirage.randint(1, 4), "supprimer": tirage.randint(1, 4), "remplacer": tirage.randint(1, 6)}
            self.verifier(a, b, couts, aligner(a, b, couts))

    def test_longues_saisies(self):
        """Deux chaînes de 300 caractères avec 25 fautes."""
        tirage = random.Random(12)
        a = "".join(tirage.choice("abcdefgh ") for _ in range(300))
        b = list(a)
        for _ in range(25):
            b[tirage.randrange(len(b))] = tirage.choice("xyz")
        b = "".join(b)
        self.verifier(a, b, {"inserer": 1, "supprimer": 1, "remplacer": 1}, aligner(a, b))
        couts = {"inserer": 1, "supprimer": 1, "remplacer": 3}
        self.verifier(a, b, couts, aligner(a, b, couts))

    def test_identiques(self):
        """Deux chaînes identiques : coût nul, aucun tiret."""
        self.assertEqual(aligner("rue du port", "rue du port"), (0, "rue du port", "rue du port"))

    def test_premiere_adresse_a_egalite(self):
        """Deux adresses au même coût : la première du carnet."""
        self.assertEqual(meilleure_adresse("rue du pxrt", ["rue du part", "rue du port"]), ("rue du part", 1))

    def test_carnet_intact(self):
        """Le carnet et les coûts reçus ne sont pas modifiés."""
        carnet = ["rue du port", "rue du parc"]
        couts = {"inserer": 2, "supprimer": 2, "remplacer": 1}
        meilleure_adresse("rue du pont", carnet, couts)
        aligner("pont", "port", couts)
        self.assertEqual(carnet, ["rue du port", "rue du parc"])
        self.assertEqual(couts, {"inserer": 2, "supprimer": 2, "remplacer": 1})
