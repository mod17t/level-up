import unittest

from passerelle import reessayer


class Capricieux:
    """Échoue les n premières fois avec l'exception donnée, puis réussit."""

    def __init__(self, echecs, exception=ConnectionError):
        self.echecs = echecs
        self.exception = exception
        self.appels = 0

    def __call__(self, robot, ordre="aller"):
        self.appels += 1
        if self.appels <= self.echecs:
            raise self.exception(f"coupure {self.appels}")
        return f"{robot}:{ordre}"


class TestReessayer(unittest.TestCase):
    def test_reussit_apres_deux_echecs(self):
        """Deux coupures puis un succès : le résultat est renvoyé."""
        cible = Capricieux(2)
        envoyer = reessayer(fois=3)(cible)
        self.assertEqual(envoyer("R-07", ordre="livrer"), "R-07:livrer")
        self.assertEqual(cible.appels, 3)

    def test_abandonne(self):
        """Toutes les tentatives échouent : la dernière exception est relancée."""
        envoyer = reessayer(fois=2)(Capricieux(5))
        with self.assertRaises(ConnectionError) as erreur:
            envoyer("R-07")
        self.assertEqual(str(erreur.exception), "coupure 2")

    def test_attente(self):
        """attente reçoit le numéro de chaque tentative échouée, sauf la dernière."""
        appels = []
        envoyer = reessayer(fois=4, attente=appels.append)(Capricieux(2))
        envoyer("R-07")
        self.assertEqual(appels, [1, 2])

    def test_nom_et_docstring(self):
        """La fonction décorée garde son nom et sa docstring."""
        @reessayer()
        def envoyer_ordre(robot):
            """Envoie un ordre."""
            return robot

        self.assertEqual((envoyer_ordre.__name__, envoyer_ordre.__doc__), ("envoyer_ordre", "Envoie un ordre."))
