import random
import unittest

from optimiseur import premier_contre_exemple, rendre_jetons, tournees_equilibrees


class TestJetons(unittest.TestCase):
    def test_huit_credits(self):
        """8 crédits avec des jetons de 1, 4 et 6 : deux jetons de 4."""
        self.assertEqual(rendre_jetons(8, [1, 4, 6]), {4: 2})

    def test_montant_nul_ou_impossible(self):
        """0 se paie sans jeton ; 7 est impossible avec 4 et 6."""
        self.assertEqual(rendre_jetons(0, [1, 4, 6]), {})
        self.assertIsNone(rendre_jetons(7, [4, 6]))

    def test_grand_montant(self):
        """19 999 crédits : 211 jetons au minimum."""
        jetons = rendre_jetons(19999, [7, 13, 29, 31, 97])
        self.assertEqual(sum(v * q for v, q in jetons.items()), 19999)
        self.assertEqual(sum(jetons.values()), 211)


class TestContreExemple(unittest.TestCase):
    def test_jetons_de_volta(self):
        """Avec 1, 4 et 6, le glouton se trompe pour la première fois à 8."""
        self.assertEqual(premier_contre_exemple([1, 4, 6], 100), 8)

    def test_euros(self):
        """Avec les valeurs des pièces en euros, le glouton ne se trompe jamais."""
        self.assertIsNone(premier_contre_exemple([1, 2, 5, 10, 20, 50], 1000))

    def test_glouton_bloque(self):
        """Avec 2 et 3, le glouton bloque à 4 alors que 2 + 2 existe."""
        self.assertEqual(premier_contre_exemple([2, 3], 50), 4)


class TestTournees(unittest.TestCase):
    def test_remplir_au_maximum_ne_suffit_pas(self):
        """Remplir chaque tournée au maximum coûte 18 ; mieux répartir coûte 14."""
        self.assertEqual(tournees_equilibrees([3, 2, 2, 5], 6), (14, [[3], [2, 2], [5]]))

    def test_rien_a_livrer(self):
        """Aucune demande : aucune tournée."""
        self.assertEqual(tournees_equilibrees([], 10), (0, []))

    def test_demande_trop_grosse(self):
        """Une demande plus grande que la capacité."""
        with self.assertRaises(ValueError):
            tournees_equilibrees([3, 12], 10)

    def test_longue_liste(self):
        """2000 demandes."""
        tirage = random.Random(5)
        demandes = [tirage.randint(20, 200) for _ in range(2000)]
        penalite, tournees = tournees_equilibrees(demandes, 1000)
        self.assertEqual(penalite, 1488932)
        self.assertEqual([d for t in tournees for d in t], demandes)
        self.assertTrue(all(t and sum(t) <= 1000 for t in tournees))
        self.assertEqual(sum((1000 - sum(t)) ** 2 for t in tournees), penalite)
