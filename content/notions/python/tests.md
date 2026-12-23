---
title: Tester en Python avec unittest
level: 3
kind: procedural
minutes: 6
summary: Écrire des tests avec unittest (la bibliothèque standard) en partant de ce que tu sais de PHPUnit, avec assertRaises, subTest, setUp et les doublures de unittest.mock.
seeAlso: [tests.premier-test-phpunit, python.typage]
---
## De PHPUnit à unittest

```python
import unittest
from autonomie import autonomie_km


class TestAutonomie(unittest.TestCase):
    def setUp(self):
        self.robot = {"charge": 80, "conso": 2.0}

    def test_charge_pleine(self):
        """80 % à 2 % par km : 40 km."""
        self.assertEqual(autonomie_km(self.robot), 40)

    def test_charge_negative_refusee(self):
        with self.assertRaises(ValueError):
            autonomie_km({"charge": -1, "conso": 2.0})
```

| PHPUnit | unittest |
|---|---|
| `extends TestCase` | `class Test…(unittest.TestCase)` |
| `testQuelqueChose()` | `test_quelque_chose(self)` : le nom commence par `test` |
| `assertSame($attendu, $obtenu)` | `assertEqual(obtenu, attendu)` (ici : obtenu en premier) |
| `expectException(X::class)` | `with self.assertRaises(X):` |
| `#[DataProvider]` | `for … : with self.subTest(cas=…):` |
| `setUp()` | `setUp(self)` |

Autres assertions : `assertTrue`, `assertIsNone`, `assertIn`, `assertAlmostEqual(a, b, places=2)` pour les
flottants, `assertCountEqual` (mêmes éléments, ordre indifférent).

## Plusieurs cas : subTest

```python
for charge, attendu in [(0, 0), (50, 25), (100, 50)]:
    with self.subTest(charge=charge):
        self.assertEqual(autonomie_km({"charge": charge, "conso": 2.0}), attendu)
```

Un cas qui échoue n'arrête pas les autres, et le rapport dit lequel.

## Doublures

`unittest.mock.Mock()` enregistre ses appels (`m.assert_called_once_with(…)`) ; souvent, un petit objet écrit
à la main (une fausse horloge) est plus lisible.

## Un bon test

Comme en PHP : un comportement par test, un nom qui le dit, les cas limites (vide, zéro, frontière exacte,
valeur refusée). Un test qui passe aussi sur une version boguée ne vérifie rien.
