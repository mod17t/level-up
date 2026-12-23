import unittest

from passerelle import reessayer


class Capricieux:
    def __init__(self, echecs, exception=ConnectionError, resultat="ok"):
        self.echecs = echecs
        self.exception = exception
        self.resultat = resultat
        self.appels = 0

    def __call__(self, *args, **kwargs):
        self.appels += 1
        if self.appels <= self.echecs:
            raise self.exception(f"coupure {self.appels}")
        return self.resultat


class TestReessayerCache(unittest.TestCase):
    def test_autre_exception_traverse(self):
        """Une exception hors de sur traverse sans nouvelle tentative."""
        cible = Capricieux(1, exception=ValueError)
        with self.assertRaises(ValueError, msg="Une ValueError doit traverser le décorateur."):
            reessayer(fois=5)(cible)()
        self.assertEqual(cible.appels, 1, "Une exception hors de sur ne déclenche aucune nouvelle tentative.")

    def test_plusieurs_types(self):
        """sur accepte un tuple de types."""
        cible = Capricieux(2, exception=TimeoutError)
        self.assertEqual(reessayer(fois=3, sur=(ConnectionError, TimeoutError))(cible)(), "ok", "Toutes les exceptions du tuple sur déclenchent une nouvelle tentative.")

    def test_resultats_faux_renvoyes(self):
        """Un résultat None ou 0 est renvoyé tel quel, sans nouvelle tentative."""
        for valeur in (None, 0, ""):
            with self.subTest(valeur=valeur):
                cible = Capricieux(0, resultat=valeur)
                self.assertEqual(reessayer()(cible)(), valeur, "Le résultat de la fonction est renvoyé tel quel, même faux.")
                self.assertEqual(cible.appels, 1, "Un succès, même avec un résultat faux, ne déclenche pas de nouvelle tentative.")

    def test_compteur_de_tentatives(self):
        """L'attribut tentatives donne le nombre de tentatives du dernier appel."""
        cible = Capricieux(2)
        envoyer = reessayer(fois=3)(cible)
        envoyer()
        premier = envoyer.tentatives
        envoyer()
        self.assertEqual((premier, envoyer.tentatives), (3, 1), "tentatives compte les essais du dernier appel seulement.")

    def test_compteur_apres_un_echec(self):
        """L'attribut tentatives est aussi à jour après un appel qui se termine par une exception."""
        envoyer = reessayer(fois=2)(Capricieux(10))
        with self.assertRaises(ConnectionError):
            envoyer()
        traverse = reessayer(fois=4)(Capricieux(1, exception=ValueError))
        with self.assertRaises(ValueError):
            traverse()
        self.assertEqual((envoyer.tentatives, traverse.tentatives), (2, 1), "tentatives compte les essais du dernier appel, même quand cet appel se termine par une exception.")

    def test_fois_invalide(self):
        """fois à 0 est refusé dès l'appel reessayer(fois=0)."""
        with self.assertRaises(ValueError, msg="fois inférieur à 1 doit lever ValueError dès l'appel reessayer(...), avant de recevoir la fonction."):
            reessayer(fois=0)

    def test_une_seule_tentative(self):
        """fois=1 : aucune nouvelle tentative, aucune attente."""
        attentes = []
        cible = Capricieux(1)
        with self.assertRaises(ConnectionError, msg="Avec fois=1, l'exception est relancée tout de suite."):
            reessayer(fois=1, attente=attentes.append)(cible)()
        self.assertEqual((cible.appels, attentes), (1, []), "Avec fois=1, une seule tentative et aucune attente.")

    def test_arguments_transmis(self):
        """Arguments positionnels et nommés transmis à chaque tentative."""
        recus = []

        @reessayer(fois=2)
        def envoyer(robot, ordre, *, priorite=1):
            recus.append((robot, ordre, priorite))
            if len(recus) == 1:
                raise ConnectionError("coupure")
            return priorite

        self.assertEqual(envoyer("R-07", "livrer", priorite=3), 3, "Le résultat de la tentative réussie est renvoyé.")
        self.assertEqual(recus, [("R-07", "livrer", 3)] * 2, "Les mêmes arguments sont transmis à chaque tentative.")
