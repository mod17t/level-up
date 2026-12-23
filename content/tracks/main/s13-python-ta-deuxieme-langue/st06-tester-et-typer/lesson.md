## Le pont avec PHP

Tu écris des tests PHPUnit depuis la saison 1 et tu lis les rapports de PHPStan depuis la saison 7. En Python,
`unittest` (dans la bibliothèque standard) joue le rôle de PHPUnit, et les vérificateurs de types (mypy,
pyright) celui de PHPStan. Les idées sont les mêmes ; seule la syntaxe change.

## unittest en une page

```python
import unittest
from autonomie import autonomie_km


class TestAutonomie(unittest.TestCase):
    def test_reserve_preservee(self):
        """La réserve de 10 % n'est jamais comptée."""
        self.assertEqual(autonomie_km(10), 0)

    def test_plusieurs_charges(self):
        for charge, km in [(40, 20.0), (100, 60.0)]:
            with self.subTest(charge=charge):
                self.assertEqual(autonomie_km(charge), km)

    def test_charge_invalide(self):
        with self.assertRaises(ValueError):
            autonomie_km(120)
```

- les méthodes de test commencent par `test` ; la docstring sert de libellé ;
- `assertEqual(obtenu, attendu)`, `assertTrue`, `assertIn`, `assertIsNone`, `assertAlmostEqual` pour les
  flottants, `assertCountEqual` quand l'ordre ne compte pas ;
- `with self.assertRaises(X):` vérifie qu'une exception est levée ;
- `subTest` joue le rôle du fournisseur de données : chaque cas est rapporté séparément.

## Des tests qui détectent les bogues

Un test n'a de valeur que s'il **échoue** quand le code est faux. Les bogues se cachent aux frontières :

| Règle | Les cas qui comptent |
|---|---|
| « au plus 25 kg » | 25 (accepté) et 25,01 (refusé) |
| « au moins 0 » | 0, et une valeur négative |
| une réserve, un seuil | juste au-dessus, pile dessus, en dessous |
| un aller-retour | la distance pile égale à la moitié de l'autonomie |

Dans l'exercice où tu écris les tests, ils sont exécutés sur le code juste (ils doivent passer) puis sur des
versions **mutantes**, chacune avec un petit bogue (ils doivent échouer). Un mutant qui survit révèle un cas
non testé.

## Le typage

```python
from collections.abc import Iterable
from dataclasses import dataclass


@dataclass(frozen=True)
class Robot:
    ident: str
    charge: float


def disponibles(robots: Iterable[Robot], charge_min: float = 30) -> list[Robot]:
    return [r for r in robots if r.charge >= charge_min]
```

- les annotations documentent le contrat, et l'éditeur s'en sert pour compléter et signaler les erreurs ;
- un vérificateur statique (mypy, pyright) les vérifie **avant** l'exécution, comme PHPStan ;
- Python **ne les vérifie pas** à l'exécution : la validation des données externes reste nécessaire ;
- accepte large en entrée (`Iterable[Robot]` : liste, générateur, tuple), renvoie précis en sortie
  (`list[Robot]`) ;
- `X | None` pour une valeur facultative, `dict[str, list[str]]` pour une structure, `Protocol` pour décrire
  un comportement sans héritage.

`typing.get_type_hints(f)` lit les annotations d'une fonction : c'est ainsi que des outils (et des tests)
vérifient qu'une fonction publique est bien annotée.
