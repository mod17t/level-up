import random
import unittest

from chantier import planning


def reference(durees, avant):
    """Relâchement répété des contraintes (lent, mais évident) et fermeture transitive pour les cycles."""
    taches = list(durees)
    atteint = {t: set() for t in taches}
    for a, b in avant:
        atteint[a].add(b)
    for _ in taches:
        for t in taches:
            for u in list(atteint[t]):
                atteint[t] |= atteint[u]
    if any(t in atteint[t] for t in taches):
        return None
    debut = {t: 0 for t in taches}
    for _ in taches:
        for a, b in avant:
            debut[b] = max(debut[b], debut[a] + durees[a])
    total = max((debut[t] + durees[t] for t in taches), default=0)
    fin_tard = {t: total for t in taches}
    for _ in taches:
        for a, b in avant:
            fin_tard[a] = min(fin_tard[a], fin_tard[b] - durees[b])
    return (total, sorted(t for t in taches if fin_tard[t] - durees[t] == debut[t]))


class TestChantierCache(unittest.TestCase):
    def test_aucune_tache(self):
        """Aucune tâche."""
        self.assertEqual(planning({}, []), (0, []))

    def test_sans_contrainte(self):
        """Sans contrainte, tout se fait en parallèle."""
        self.assertEqual(planning({"b": 10, "a": 25, "c": 25}, []), (25, ["a", "c"]))

    def test_cycle(self):
        """Une boucle de contraintes rend le chantier impossible."""
        self.assertIsNone(planning({"a": 1, "b": 2, "c": 3, "d": 4}, [("a", "b"), ("b", "c"), ("c", "b"), ("a", "d")]))
        self.assertIsNone(planning({"a": 5}, [("a", "a")]))

    def test_contraintes_en_double(self):
        """Une contrainte répétée ne bloque pas le chantier."""
        self.assertEqual(planning({"b": 3, "a": 4}, [("b", "a"), ("b", "a")]), (7, ["a", "b"]))

    def test_duree_nulle(self):
        """Une tâche de durée nulle peut être critique, ou non."""
        self.assertEqual(planning({"feu_vert": 0, "montage": 10, "essai": 5}, [("montage", "feu_vert"), ("feu_vert", "essai")]), (15, ["essai", "feu_vert", "montage"]))
        self.assertEqual(planning({"signature": 0, "montage": 10}, []), (10, ["montage"]))

    def test_deux_chemins_critiques(self):
        """Deux chemins de même durée sont tous deux critiques ; une marge d'une minute suffit à ne pas l'être."""
        durees = {"a": 5, "b": 10, "c": 7, "d": 8, "e": 2, "f": 14}
        avant = [("a", "b"), ("b", "e"), ("c", "d"), ("d", "e"), ("a", "f")]
        self.assertEqual(planning(durees, avant), (19, ["a", "f"]))
        durees["c"] = 9
        self.assertEqual(planning(durees, avant), (19, ["a", "c", "d", "e", "f"]))

    def test_comparaison(self):
        """Comparaison avec un calcul lent mais évident, sur des chantiers tirés au hasard."""
        aleatoire = random.Random(11)
        for _ in range(150):
            taches = aleatoire.sample("abcdefgh", aleatoire.randint(1, 8))
            durees = {t: aleatoire.randint(0, 6) for t in taches}
            avant = [tuple(aleatoire.sample(taches, 2)) for _ in range(aleatoire.randint(0, 9)) if len(taches) > 1]
            self.assertEqual(planning(durees, avant), reference(durees, avant), f"durées {durees}, contraintes {avant}")

    def test_volume(self):
        """20 000 tâches et 60 000 contraintes."""
        aleatoire = random.Random(4)
        n = 20_000
        noms = [f"t{i:05d}" for i in range(n)]
        # Une chaîne qui va de la dernière tâche à la première, plus des contraintes au hasard compatibles avec elle et
        # proches dans la chaîne : le graphe reste très profond (aucune récursion ne tient).
        melange = noms[:]
        aleatoire.shuffle(melange)
        durees = {nom: aleatoire.randint(0, 50) for nom in melange}
        avant = [(noms[i + 1], noms[i]) for i in range(n - 1)]
        for _ in range(60_000 - (n - 1)):
            i = aleatoire.randrange(n - 2)
            j = min(n - 1, i + aleatoire.randint(2, 30))
            avant.append((noms[j], noms[i]))
        resultat = planning(durees, avant)
        self.assertIsNotNone(resultat)
        total, critiques = resultat
        self.assertEqual(total, sum(durees.values()), "La durée totale du chantier est fausse.")
        self.assertEqual(critiques, sorted(noms), "La liste des tâches critiques est fausse.")
        self.assertIsNone(planning(durees, avant + [(noms[0], noms[n - 1])]))


if __name__ == "__main__":
    unittest.main()
