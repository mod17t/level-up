import itertools
import random
import unittest
from fractions import Fraction
from math import gcd

from certification import chance_equipes_valides, inverse_certifie, verifie_equipes


def inverse_valable(a, m, reponse):
    sorte, valeur = reponse
    if sorte == "inverse":
        return 0 <= valeur < m and (a * valeur) % m == 1
    if sorte == "diviseur":
        return valeur > 1 and a % valeur == 0 and m % valeur == 0
    return False


class TestInverseCache(unittest.TestCase):
    def test_petits_cas_exhaustifs(self):
        """Tous les a de -30 à 30 pour m de 2 à 30 : la preuve fournie doit être juste."""
        for m in range(2, 31):
            for a in range(-30, 31):
                reponse = inverse_certifie(a, m)
                self.assertTrue(inverse_valable(a, m, reponse), "la preuve renvoyée pour (a, m) = %r est fausse" % ((a, m),))
                self.assertEqual(reponse[0] == "inverse", gcd(a, m) == 1, "la sorte de réponse ne correspond pas à l'inversibilité de %r" % ((a, m),))

    def test_grands_nombres(self):
        """Des nombres de trois cents chiffres : chercher l'inverse un par un est hors de question."""
        rng = random.Random(1100)
        for _ in range(30):
            m = rng.randrange(10**299, 10**300)
            a = rng.randrange(-10**300, 10**300)
            self.assertTrue(inverse_valable(a, m, inverse_certifie(a, m)), "la preuve renvoyée pour de grands nombres est fausse")
        p = 2**521 - 1
        self.assertTrue(inverse_valable(3 * p, 7 * p, inverse_certifie(3 * p, 7 * p)), "un facteur commun énorme doit être détecté")


class TestVerificateurCache(unittest.TestCase):
    def test_boucle_qui_repasse(self):
        """Une boucle impaire qui repasse par le même robot reste une preuve valable."""
        paires = [(0, 1), (1, 2), (2, 0), (2, 3)]
        self.assertTrue(verifie_equipes(4, paires, ("cycle", [0, 1, 2, 3, 2])), "une boucle impaire avec un robot répété prouve l'impossibilité")

    def test_paire_dans_l_autre_sens(self):
        """Les paires ne sont pas orientées : (1, 0) relie aussi 0 à 1."""
        self.assertTrue(verifie_equipes(3, [(1, 0), (2, 1), (0, 2)], ("cycle", [0, 1, 2])), "une paire relie ses robots dans les deux sens")

    def test_preuves_fausses(self):
        """Longueur paire, boucle non refermée, boucle vide, répartition qui ne sépare pas : refusées."""
        carre = [(0, 1), (1, 2), (2, 3), (3, 0)]
        self.assertFalse(verifie_equipes(4, carre, ("cycle", [0, 1, 2, 3])), "une boucle de longueur paire ne prouve rien")
        self.assertFalse(verifie_equipes(4, carre, ("cycle", [0, 1, 0])), "le dernier pas de la boucle doit aussi être une paire incompatible")
        self.assertFalse(verifie_equipes(4, carre, ("cycle", [])), "une boucle vide ne prouve rien")
        self.assertFalse(verifie_equipes(4, carre, ("cycle", [1])), "un robot seul n'est pas incompatible avec lui-même")
        self.assertFalse(verifie_equipes(4, carre, ("equipes", [0, 1, 1, 0])), "une paire incompatible est dans la même équipe")

    def test_reponses_mal_formees(self):
        """Mauvaise longueur, valeur autre que 0 ou 1, sorte inconnue : False, sans exception."""
        paires = [(0, 1)]
        self.assertFalse(verifie_equipes(3, paires, ("equipes", [0, 1])), "il faut un camp par robot")
        self.assertFalse(verifie_equipes(2, paires, ("equipes", [0, 1, 0])), "il faut exactement un camp par robot")
        self.assertFalse(verifie_equipes(2, paires, ("equipes", [0, 2])), "un camp vaut 0 ou 1")
        self.assertFalse(verifie_equipes(2, paires, ("equipes", [-1, 0])), "un camp vaut 0 ou 1")
        self.assertFalse(verifie_equipes(2, paires, ("groupes", [0, 1])), "une sorte de réponse inconnue n'est pas une preuve")

    def test_comparaison_exhaustive(self):
        """De petites boucles tirées au hasard, comparées à la définition."""
        rng = random.Random(1170)
        for _ in range(300):
            n = rng.randint(2, 6)
            paires = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < 0.5]
            boucle = [rng.randrange(n) for _ in range(rng.randint(1, 7))]
            liens = {frozenset(p) for p in paires}
            attendu = len(boucle) % 2 == 1 and all(frozenset((boucle[i], boucle[(i + 1) % len(boucle)])) in liens and boucle[i] != boucle[(i + 1) % len(boucle)] for i in range(len(boucle)))
            self.assertEqual(verifie_equipes(n, paires, ("cycle", list(boucle))), attendu, "verdict faux pour une petite boucle")

    def test_grand_plan(self):
        """Cent mille robots en cercle impair, et une boucle de cent mille robots à vérifier."""
        n = 99_999
        paires = [(i, (i + 1) % n) for i in range(n)]
        self.assertTrue(verifie_equipes(n, paires, ("cycle", list(range(n)))), "la grande boucle impaire est une preuve valable")
        self.assertFalse(verifie_equipes(n, paires, ("cycle", list(range(n - 1)) + [n - 3])), "la grande boucle ne se referme pas")
        chaine = paires[:-1]
        self.assertTrue(verifie_equipes(n, chaine, ("equipes", [i % 2 for i in range(n)])), "la grande répartition alternée est valable")

    def test_listes_intactes(self):
        """Le vérificateur ne modifie ni les paires ni la réponse."""
        paires = [(0, 1), (1, 2), (2, 0)]
        boucle = [0, 1, 2]
        verifie_equipes(3, paires, ("cycle", boucle))
        self.assertEqual((paires, boucle), ([(0, 1), (1, 2), (2, 0)], [0, 1, 2]), "une liste reçue a été modifiée")


def chance_exhaustive(n, paires):
    bonnes = sum(1 for c in itertools.product((0, 1), repeat=n) if all(c[u] != c[v] for u, v in paires))
    return Fraction(bonnes, 2**n)


class TestChanceCachee(unittest.TestCase):
    def test_robots_isoles(self):
        """Des robots sans aucune incompatibilité ne réduisent pas la chance."""
        self.assertEqual(chance_equipes_valides(5, [(0, 1)]), Fraction(1, 2), "un robot isolé peut être dans n'importe quelle équipe")
        self.assertEqual(chance_equipes_valides(1, []), Fraction(1), "sans paire, toute répartition est valable")

    def test_paires_en_double(self):
        """Une paire répétée ne compte qu'une contrainte."""
        self.assertEqual(chance_equipes_valides(2, [(0, 1), (1, 0), (0, 1)]), Fraction(1, 2), "une paire répétée ne change rien")

    def test_comparaison_exhaustive(self):
        """De petits plans tirés au hasard, comparés à l'essai des 2ⁿ répartitions."""
        rng = random.Random(1171)
        for _ in range(200):
            n = rng.randint(1, 9)
            paires = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < 0.2]
            self.assertEqual(chance_equipes_valides(n, paires), chance_exhaustive(n, paires), "probabilité fausse pour un petit plan")

    def test_grand_plan(self):
        """Cent mille robots : des chaînes séparées, puis un cycle impair tout au bout."""
        n = 100_000
        paires = [(i, i + 1) for i in range(0, n - 1) if i % 10 != 9]
        self.assertEqual(chance_equipes_valides(n, paires), Fraction(1, 2**(n - n // 10)), "probabilité fausse pour le grand plan")
        paires += [(n - 3, n - 1)]
        self.assertEqual(chance_equipes_valides(n, paires), Fraction(0), "le cycle impair du dernier morceau rend la répartition impossible")


if __name__ == "__main__":
    unittest.main()
