import unittest

from entrepot import pas_jusqu_au_quai


class TestEntrepot(unittest.TestCase):
    def test_exemple(self):
        """L'exemple de l'énoncé."""
        self.assertEqual(pas_jusqu_au_quai(["R.#Q", ".##.", "...."]), 7)

    def test_quai_voisin(self):
        """Un quai juste à côté."""
        self.assertEqual(pas_jusqu_au_quai(["RQ"]), 1)

    def test_quai_inaccessible(self):
        """Un mur sépare le robot du quai."""
        self.assertEqual(pas_jusqu_au_quai(["R#Q"]), -1)

    def test_sans_quai(self):
        """Aucun quai sur le plan."""
        self.assertEqual(pas_jusqu_au_quai(["R.."]), -1)


if __name__ == "__main__":
    unittest.main()
