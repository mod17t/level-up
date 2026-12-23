import unittest

from alignement import aligner, meilleure_adresse

FAUTES_DE_FRAPPE_CHERES = {"inserer": 1, "supprimer": 1, "remplacer": 3}


class TestAlignement(unittest.TestCase):
    def verifier(self, a, b, couts, resultat, attendu):
        cout, haut, bas = resultat
        self.assertEqual(cout, attendu)
        self.assertEqual(len(haut), len(bas))
        self.assertEqual(haut.replace("-", ""), a)
        self.assertEqual(bas.replace("-", ""), b)
        total = 0
        for x, y in zip(haut, bas):
            self.assertFalse(x == "-" and y == "-", "une colonne vide")
            total += couts["inserer"] if x == "-" else couts["supprimer"] if y == "-" else 0 if x == y else couts["remplacer"]
        self.assertEqual(total, cout)

    def test_couts_unitaires(self):
        """Ru des lillas : deux modifications."""
        unitaires = {"inserer": 1, "supprimer": 1, "remplacer": 1}
        self.verifier("ru des lillas", "rue des lilas", unitaires, aligner("ru des lillas", "rue des lilas"), 2)
        self.verifier("porte", "parc", unitaires, aligner("porte", "parc"), 3)

    def test_remplacement_cher(self):
        """Un remplacement à 3 coûte plus qu'une suppression et une insertion."""
        self.verifier("chat", "chut", FAUTES_DE_FRAPPE_CHERES, aligner("chat", "chut", FAUTES_DE_FRAPPE_CHERES), 2)
        self.verifier("porte", "parc", FAUTES_DE_FRAPPE_CHERES, aligner("porte", "parc", FAUTES_DE_FRAPPE_CHERES), 5)

    def test_chaine_vide(self):
        """Une chaîne vide : tout insérer, ou tout supprimer."""
        self.assertEqual(aligner("", "abc"), (3, "---", "abc"))
        self.assertEqual(aligner("abc", ""), (3, "abc", "---"))

    def test_meilleure_adresse(self):
        """L'adresse la moins chère dépend des coûts."""
        carnet = ["rue des lilas", "rue des lys", "place du marche"]
        self.assertEqual(meilleure_adresse("rue des lis", carnet), ("rue des lys", 1))
        self.assertEqual(meilleure_adresse("rue des lis", carnet, {"inserer": 1, "supprimer": 2, "remplacer": 5}), ("rue des lilas", 2))
        self.assertIsNone(meilleure_adresse("rue des lis", []))
