import random
import unittest
from math import comb

from itineraires import itineraires


def reference(n, rues, depart, arrivee):
    """Énumère tous les itinéraires sans répétition de carrefour (petits graphes seulement)."""
    voisins = [[] for _ in range(n)]
    for a, b, m in rues:
        voisins[a].append((b, m))
        voisins[b].append((a, m))
    temps = {}

    def explorer(c, t, vus):
        if c == arrivee:
            temps[t] = temps.get(t, 0) + 1
            return
        for v, m in voisins[c]:
            if v not in vus:
                vus.add(v)
                explorer(v, t + m, vus)
                vus.remove(v)

    explorer(depart, 0, {depart})
    if not temps:
        return None
    meilleur = min(temps)
    return (meilleur, temps[meilleur])


class TestItinerairesCaches(unittest.TestCase):
    def test_meme_carrefour(self):
        """Aller d'un carrefour à lui-même."""
        self.assertEqual(itineraires(3, [(0, 1, 2)], 1, 1), (0, 1))

    def test_rues_paralleles(self):
        """Deux rues entre les mêmes carrefours, de même durée ou non."""
        self.assertEqual(itineraires(2, [(0, 1, 7), (1, 0, 7), (0, 1, 9)], 0, 1), (7, 2))

    def test_double_sens(self):
        """Les rues se prennent dans les deux sens."""
        self.assertEqual(itineraires(3, [(1, 0, 4), (2, 1, 1)], 2, 0), (5, 1))

    def test_le_plus_court_seulement(self):
        """Seuls les itinéraires du temps minimal comptent, même s'ils ont plus de rues."""
        self.assertEqual(itineraires(4, [(0, 3, 10), (0, 1, 3), (1, 2, 3), (2, 3, 3), (0, 2, 6)], 0, 3), (9, 2))

    def test_entrees_perimees(self):
        """Un carrefour atteint d'abord par un détour, puis par un chemin plus court."""
        rues = [(0, 1, 10), (0, 2, 1), (2, 1, 1), (1, 3, 1), (1, 4, 1), (3, 5, 1), (4, 5, 1)]
        self.assertEqual(itineraires(6, rues, 0, 5), (4, 2))

    def test_comparaison(self):
        """Comparaison avec l'énumération de tous les itinéraires, sur de petits plans tirés au hasard."""
        aleatoire = random.Random(9)
        for _ in range(200):
            n = aleatoire.randint(1, 7)
            rues = [(aleatoire.randrange(n), aleatoire.randrange(n), aleatoire.randint(1, 3)) for _ in range(aleatoire.randint(0, 10))]
            rues = [(a, b, m) for a, b, m in rues if a != b]
            depart, arrivee = aleatoire.randrange(n), aleatoire.randrange(n)
            self.assertEqual(itineraires(n, rues, depart, arrivee), reference(n, rues, depart, arrivee), f"{n} carrefours, rues {rues}, de {depart} à {arrivee}")

    def test_volume(self):
        """Une grille de 20 000 carrefours, et 60 000 rues."""
        largeur, hauteur = 200, 100
        n = largeur * hauteur
        rues = []
        for y in range(hauteur):
            for x in range(largeur):
                c = y * largeur + x
                if x + 1 < largeur:
                    rues.append((c, c + 1, 1))
                if y + 1 < hauteur:
                    rues.append((c, c + largeur, 1))
        # Des raccourcis trop longs pour servir, qui remplissent le tas d'entrées.
        aleatoire = random.Random(1)
        while len(rues) < 60_000:
            rues.append((aleatoire.randrange(n), aleatoire.randrange(n), 1_000_000))
        aleatoire.shuffle(rues)
        resultat = itineraires(n, rues, 0, n - 1)
        self.assertEqual(resultat, (largeur + hauteur - 2, comb(largeur + hauteur - 2, hauteur - 1) % 1_000_000_007), "Le résultat est faux.")
        self.assertIsNone(itineraires(n + 1, rues, 0, n), "Le résultat est faux.")


if __name__ == "__main__":
    unittest.main()
