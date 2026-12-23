import random
import unittest

from releves import recharge_la_plus_forte, recharge_lente


def references(releves, ecart_max):
    longueur, somme = [], []
    for i, valeur in enumerate(releves):
        longueur.append(1 + max([longueur[j] for j in range(i) if 0 < valeur - releves[j] <= ecart_max], default=0))
        somme.append(valeur + max([somme[j] for j in range(i) if releves[j] < valeur], default=0))
    return max(longueur, default=0), max(somme, default=0)


class TestRelevesCaches(unittest.TestCase):
    def verifier(self, releves, sous_sequence, ecart_max=None):
        reste = iter(releves)
        self.assertTrue(all(valeur in reste for valeur in sous_sequence), "Ce n'est pas une sous-séquence des relevés.")
        for avant, apres in zip(sous_sequence, sous_sequence[1:]):
            self.assertGreater(apres, avant, "La sous-séquence doit être strictement croissante.")
            if ecart_max is not None:
                self.assertLessEqual(apres - avant, ecart_max, "Une hausse dépasse l'écart maximal.")

    def test_petits_cas_au_hasard(self):
        """Trois cents petits cas comparés à une référence."""
        for graine in range(300):
            tirage = random.Random(graine)
            releves = [tirage.randint(1, 30) for _ in range(tirage.randint(0, 12))]
            ecart_max = tirage.randint(1, 10)
            longueur, somme = references(releves, ecart_max)
            lente = recharge_lente(releves, ecart_max)
            self.verifier(releves, lente, ecart_max)
            self.assertEqual(len(lente), longueur)
            total, forte = recharge_la_plus_forte(releves)
            self.verifier(releves, forte)
            self.assertEqual(total, somme)
            self.assertEqual(sum(forte), total, "La somme annoncée ne correspond pas à la sous-séquence.")

    def test_longs_releves(self):
        """Mille relevés."""
        for graine, longueur, somme in [(9, 20, 173516), (10, 22, 169072)]:
            tirage = random.Random(graine)
            releves = [tirage.randint(1, 5000) for _ in range(1000)]
            lente = recharge_lente(releves, 60)
            self.verifier(releves, lente, 60)
            self.assertEqual(len(lente), longueur)
            total, forte = recharge_la_plus_forte(releves)
            self.verifier(releves, forte)
            self.assertEqual((total, sum(forte)), (somme, somme))

    def test_decroissants(self):
        """Des relevés qui ne font que baisser : un seul relevé, le plus fort pour la somme."""
        self.assertEqual(len(recharge_lente([9, 7, 5, 3], 4)), 1)
        self.assertEqual(recharge_la_plus_forte([9, 7, 5, 3]), (9, [9]))

    def test_entree_intacte(self):
        """La liste reçue n'est pas modifiée."""
        releves = [3, 1, 2]
        recharge_lente(releves, 2)
        recharge_la_plus_forte(releves)
        self.assertEqual(releves, [3, 1, 2])
