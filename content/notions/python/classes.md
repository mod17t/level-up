---
title: Classes et dataclasses
level: 3
kind: procedural
minutes: 8
summary: Les classes Python (self, attributs d'instance et de classe, propriétés, méthodes spéciales) et les dataclasses, qui écrivent pour toi le constructeur, l'affichage, l'égalité et l'ordre.
seeAlso: [conception.invariants, php.immuabilite, python.typage]
---
## Une classe

```python
class Robot:
    vitesse_max = 6.0                       # attribut de CLASSE : partagé par toutes les instances

    def __init__(self, ident: str, charge: float) -> None:
        self.ident = ident                  # attributs d'INSTANCE
        self._charge = charge

    @property
    def charge(self) -> float:              # se lit comme un attribut : robot.charge
        return self._charge

    def __repr__(self) -> str:
        return f"Robot({self.ident!r}, {self._charge})"
```

- `self` est explicite : c'est le `$this` de PHP, écrit en premier paramètre de chaque méthode ;
- pas de `private` : `_charge` signifie « interne, n'y touche pas » par convention ;
- un attribut **modifiable** de classe (`livraisons = []`) est partagé par toutes les instances : piège
  fréquent, on l'initialise dans `__init__`.

## Les méthodes spéciales

| Méthode | Appelée par |
|---|---|
| `__repr__` | `repr(x)`, l'affichage dans la console et les messages de test |
| `__eq__` | `a == b` (sans elle : identité, comme `is`) |
| `__lt__` | `a < b`, `sorted` |
| `__len__`, `__iter__`, `__contains__` | `len(x)`, `for … in x`, `elem in x` |
| `__hash__` | clé de dict, élément de set |

## Les dataclasses

```python
from dataclasses import dataclass, field

@dataclass(frozen=True, order=True)
class Colis:
    priorite: int
    ident: str
    poids: float = 0.0
    tags: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        if self.poids < 0:
            raise ValueError("poids négatif")
```

`@dataclass` génère `__init__`, `__repr__`, `__eq__` d'après les champs annotés. `order=True` ajoute la
comparaison champ par champ dans l'ordre de déclaration ; `frozen=True` interdit la modification (et rend
l'objet hachable). `__post_init__` vérifie les invariants juste après la construction.

Une valeur par défaut modifiable s'écrit `field(default_factory=list)`, jamais `= []`.

## Hériter

`class RobotFrigo(Robot):`, et `super().__init__(...)` pour appeler le constructeur parent. Comme en PHP, on
préfère souvent la composition.
