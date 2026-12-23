import unittest

from annuaire import Annuaire


def annuaire(*adresses):
    a = Annuaire()
    for adresse in adresses:
        a.ajouter(adresse)
    return a


class TestAnnuaire(unittest.TestCase):
    def test_suggestions_dans_l_ordre(self):
        """Les premières adresses d'un préfixe, dans l'ordre de tri."""
        a = annuaire("RUE DU PORT", "RUE DE LYON", "RUE DES LILAS", "AVENUE DU LAC", "RUE")
        self.assertEqual(a.suggestions("RUE D", 2), ["RUE DE LYON", "RUE DES LILAS"])
        self.assertEqual(a.suggestions("RUE", 10), ["RUE", "RUE DE LYON", "RUE DES LILAS", "RUE DU PORT"])

    def test_aucune_suggestion(self):
        """Un préfixe inconnu ne donne rien."""
        self.assertEqual(annuaire("QUAI NORD").suggestions("QUAI S", 3), [])

    def test_retirer(self):
        """Une adresse retirée ne revient plus, ses voisines restent."""
        a = annuaire("RUE DE LYON", "RUE DE LYS")
        self.assertTrue(a.retirer("RUE DE LYON"))
        self.assertEqual(a.suggestions("RUE", 5), ["RUE DE LYS"])
        self.assertEqual(a.compter("RUE DE LY"), 1)
        self.assertFalse(a.retirer("RUE DE LYON"))

    def test_grand_annuaire(self):
        """Vingt mille adresses dans la même rue, mille saisies au clavier."""
        a = Annuaire()
        for n in range(20_000):
            a.ajouter(f"RUE DU QUAI {n}")
        for _ in range(1000):
            self.assertEqual(a.suggestions("RUE DU QUAI ", 3), ["RUE DU QUAI 0", "RUE DU QUAI 1", "RUE DU QUAI 10"])
