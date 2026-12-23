import unittest

from regles import consequences, preuve

REGLES = [
    (["prete", "quai_libre"], "depart"),
    (["pleine", "testee"], "prete"),
    (["pleine"], "chargee"),
]
FAITS = {"pleine", "testee", "quai_libre"}


class TestRegles(unittest.TestCase):
    def test_consequences_du_ticket(self):
        """Tous les faits déduits, faits de départ compris."""
        self.assertEqual(consequences(REGLES, FAITS), FAITS | {"prete", "chargee", "depart"})

    def test_preuve_du_ticket(self):
        """La règle 1 puis la règle 0 ; la règle 2 ne sert pas."""
        self.assertEqual(preuve(REGLES, FAITS, "depart"), [1, 0])

    def test_but_deja_connu(self):
        """Un fait de départ n'a besoin d'aucune règle."""
        self.assertEqual(preuve(REGLES, FAITS, "pleine"), [])

    def test_but_impossible(self):
        """Un fait qui ne se déduit pas."""
        self.assertIsNone(preuve(REGLES, FAITS, "panne"))


if __name__ == "__main__":
    unittest.main()
