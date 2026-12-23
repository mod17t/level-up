import random
import unittest

from regles import consequences, preuve


def point_fixe(regles, faits):
    connus = set(faits)
    change = True
    while change:
        change = False
        for premisses, conclusion in regles:
            if conclusion not in connus and all(p in connus for p in premisses):
                connus.add(conclusion)
                change = True
    return connus


def preuve_valable(regles, faits, but, indices):
    if len(set(indices)) != len(indices):
        return False
    connus = set(faits)
    apportes = []
    for i in indices:
        premisses, conclusion = regles[i]
        if not all(p in connus for p in premisses) or conclusion in connus:
            return False
        connus.add(conclusion)
        apportes.append(conclusion)
    if but not in connus:
        return False
    for k, fait in enumerate(apportes):
        if fait != but and not any(fait in regles[j][0] for j in indices[k + 1:]):
            return False
    return True


class TestReglesCachees(unittest.TestCase):
    def test_regle_sans_premisse_et_premisses_repetees(self):
        """Une règle sans prémisse s'applique toujours ; une prémisse répétée ne compte qu'une fois."""
        regles = [([], "a"), (["a", "a"], "b"), (["b", "c"], "d")]
        self.assertEqual(consequences(regles, set()), {"a", "b"})
        self.assertEqual(preuve(regles, set(), "b"), [0, 1])
        self.assertIsNone(preuve(regles, set(), "d"))

    def test_conclusions_concurrentes(self):
        """Deux règles produisent le même fait : une seule figure dans la preuve."""
        regles = [(["x"], "y"), (["x"], "y"), (["y"], "z")]
        indices = preuve(regles, {"x"}, "z")
        self.assertTrue(preuve_valable(regles, {"x"}, "z", indices), indices)
        self.assertEqual(len(indices), 2)

    def test_comparaison_aleatoire(self):
        """Des règles tirées au hasard, comparées à la recherche du point fixe."""
        rng = random.Random(1103)
        for _ in range(150):
            nb_faits = rng.randint(1, 12)
            noms = [f"f{i}" for i in range(nb_faits)]
            regles = [
                ([rng.choice(noms) for _ in range(rng.randint(0, 3))], rng.choice(noms))
                for _ in range(rng.randint(0, 15))
            ]
            faits = set(rng.sample(noms, rng.randint(0, min(3, nb_faits))))
            attendu = point_fixe(regles, faits)
            self.assertEqual(consequences(regles, faits), attendu, (regles, faits))
            for but in noms:
                indices = preuve(regles, faits, but)
                if but in faits:
                    self.assertEqual(indices, [])
                elif but in attendu:
                    self.assertTrue(preuve_valable(regles, faits, but, indices), (regles, faits, but, indices))
                else:
                    self.assertIsNone(indices)

    def test_longue_chaine_en_ordre_inverse(self):
        """20 000 règles en chaîne, écrites à l'envers : le moteur reste linéaire."""
        n = 20_000
        regles = [([f"e{i}", "cle"], f"e{i + 1}") for i in range(n - 1, -1, -1)]
        regles.append((["e0"], "cle"))
        faits = {"e0"}
        connus = consequences(regles, faits)
        self.assertEqual(len(connus), n + 2)
        indices = preuve(regles, faits, f"e{n}")
        self.assertEqual(len(indices), n + 1)
        self.assertEqual(indices[0], n)
        self.assertEqual(indices[-1], 0)


if __name__ == "__main__":
    unittest.main()
