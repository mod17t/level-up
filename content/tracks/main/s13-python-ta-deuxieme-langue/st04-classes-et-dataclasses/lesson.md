## Le pont avec PHP

Les classes PHP de FlottO avaient un constructeur à promotion de propriétés, des propriétés `readonly`, des
méthodes `equals()` écrites à la main. Python a les mêmes idées, avec moins de cérémonie : pas de visibilité
(`_nom` signifie « interne » par convention), `self` en premier paramètre, et des **méthodes spéciales**
(`__eq__`, `__len__`…) que le langage appelle pour toi.

## Une classe

```python
class Robot:
    def __init__(self, ident: str, charge: float) -> None:
        if not 0 <= charge <= 100:
            raise ValueError(f"charge invalide : {charge}")
        self.ident = ident
        self._charge = charge

    @property
    def charge(self) -> float:
        return self._charge

    def __repr__(self) -> str:
        return f"Robot({self.ident!r}, charge={self._charge})"
```

- `__init__` initialise ; tout ce qui est rangé dans `self` est un attribut **d'instance** ;
- `@property` : une méthode qui se lit comme un attribut (`robot.charge`), sans parenthèses, et sans
  possibilité d'affectation si l'on ne définit pas de setter ;
- `__repr__` : ce qu'affichent la console, les messages de test et les journaux.

Piège : `class Robot: missions = []` crée **une** liste partagée par tous les robots. Les données propres à
chaque objet s'initialisent dans `__init__`.

## Les dataclasses

Pour un objet qui est surtout des données, `@dataclass` écrit le constructeur, `__repr__` et `__eq__` à ta
place, d'après les champs annotés :

```python
from dataclasses import dataclass, field, replace

@dataclass(frozen=True)
class Colis:
    ident: str
    poids: float
    priorite: int = 1
    etiquettes: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        if self.poids <= 0:
            raise ValueError("poids invalide")
```

- `frozen=True` : toute affectation lève `FrozenInstanceError` ; l'objet devient aussi hachable (clé de
  dict, élément de set). Pour « modifier », on copie : `replace(colis, priorite=3)` ;
- `order=True` : `<`, `>`, `sorted` comparent les champs dans l'ordre de déclaration (souvent, une clé de tri
  explicite est plus claire) ;
- une valeur par défaut modifiable s'écrit `field(default_factory=list)` ;
- `__post_init__` est appelée juste après le constructeur généré : c'est la place des invariants. Un objet
  invalide **n'existe jamais**.

## Une classe qui se comporte comme une collection

| Pour écrire | Définis |
|---|---|
| `len(flotte)` | `__len__` |
| `for r in flotte` | `__iter__` (souvent un générateur : `yield from …`) |
| `"R-07" in flotte` | `__contains__` |
| `flotte["R-07"]` | `__getitem__` (lève `KeyError` si absent) |

Le code appelant manipule alors la flotte comme une liste ou un dict, sans connaître sa structure interne.
