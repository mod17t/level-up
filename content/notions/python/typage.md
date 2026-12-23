---
title: Le typage en Python
level: 3
kind: conceptual
minutes: 6
summary: Les annotations de type (list[int], X | None, TypedDict, Protocol) documentent le code et sont vérifiées par des outils comme mypy, mais jamais par Python à l'exécution.
seeAlso: [php.analyse-statique, python.classes]
---
## Des annotations, pas des contrôles

```python
def autonomie_km(charge: float, conso: float) -> float:
    return charge / conso

autonomie_km("80", 2)      # Python l'exécute… et lève TypeError dans la division
```

Python **n'applique pas** les annotations à l'exécution. Elles servent aux lecteurs, à l'éditeur et aux
vérificateurs statiques (mypy, pyright), comme PHPStan pour PHP. Sans ces outils, une annotation fausse ne
déclenche rien.

## Les formes courantes

```python
ids: list[str]
charges: dict[str, float]
position: tuple[float, float]
trace: tuple[str, ...]               # longueur quelconque
robot: Robot | None = None           # ou Optional[Robot]
def appliquer(f: Callable[[Colis], bool]) -> None: ...
def lire(lignes: Iterable[str]) -> Iterator[Trame]: ...
```

Accepte large en entrée (`Iterable`, `Sequence`), renvoie précis en sortie (`list`, `Iterator`).

## Décrire une forme

```python
class Trame(TypedDict):
    robot: str
    charge: float

class Rechargeable(Protocol):
    def recharger(self, minutes: int) -> None: ...
```

`TypedDict` décrit un dict à clés fixes (du JSON). `Protocol` décrit ce qu'un objet sait faire, sans héritage :
tout objet qui a une méthode `recharger(minutes)` convient (typage structurel, « duck typing » vérifié).

## Ce que le typage ne fait pas

Il ne valide pas les données externes : un JSON reçu doit être vérifié à l'exécution (`isinstance`,
`__post_init__`, une bibliothèque de validation). Le typage prouve la cohérence du code, pas celle des
entrées.
