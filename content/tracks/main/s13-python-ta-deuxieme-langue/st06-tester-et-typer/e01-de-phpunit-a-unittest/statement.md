## Exemple commenté : de PHPUnit à unittest

La fonction `autonomie_km(charge, terrain="plat", reserve=10)` donne la distance qu'un robot peut parcourir
sans entamer sa réserve de batterie. Ses tests :

```python
import unittest

from autonomie import autonomie_km


class TestAutonomie(unittest.TestCase):
    def test_plat(self):
        """Sur le plat : 1,5 % par km."""
        self.assertEqual(autonomie_km(70), 40.0)

    def test_frontiere_de_la_reserve(self):
        """À la réserve, plus d'autonomie ; juste au-dessus, un peu."""
        self.assertEqual(autonomie_km(10), 0)
        self.assertGreater(autonomie_km(11), 0)

    def test_terrains(self):
        """Chaque terrain a sa consommation."""
        for terrain, attendu in [("plat", 60.0), ("cote", 36.0), ("descente", 90.0)]:
            with self.subTest(terrain=terrain):
                self.assertAlmostEqual(autonomie_km(100, terrain), attendu, places=1)

    def test_charge_impossible(self):
        """Une charge de plus de 100 % est refusée."""
        with self.assertRaises(ValueError):
            autonomie_km(120)
```

Correspondances avec PHPUnit :

1. `class TestAutonomie(unittest.TestCase)` : `final class AutonomieTest extends TestCase` ; les méthodes
   `test_…` sont des tests.
2. `assertEqual(obtenu, attendu)` : l'équivalent de `assertSame`, avec l'ordre inverse.
3. `subTest` remplace le fournisseur de données : chaque terrain est un cas rapporté séparément, et un échec
   n'arrête pas les suivants.
4. `with self.assertRaises(ValueError):` remplace `expectException`.
5. Le test de la réserve vise la **frontière** : c'est là qu'un bogue se cache.
