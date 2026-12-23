## Exemple commenté : la mission en dataclass

Une mission était un dict ; la voici en dataclass :

```python
from dataclasses import dataclass, field, replace

STATUTS = {"prevue", "en_cours", "terminee"}


@dataclass(frozen=True)
class Mission:
    ident: str
    robot: str
    distance_km: float
    statut: str = "prevue"
    etapes: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        if self.distance_km <= 0:
            raise ValueError(f"distance invalide : {self.distance_km}")
        if self.statut not in STATUTS:
            raise ValueError(f"statut inconnu : {self.statut}")

    @property
    def longue(self) -> bool:
        return self.distance_km > 5

    def terminer(self) -> "Mission":
        return replace(self, statut="terminee")
```

1. Les champs annotés deviennent les paramètres du `__init__` généré, dans l'ordre ; ceux qui ont une valeur
   par défaut viennent après les autres.
2. `field(default_factory=list)` crée une **nouvelle** liste pour chaque mission. Écrire `= []` est refusé par
   `dataclass`, justement pour éviter la liste partagée.
3. `__post_init__` refuse une distance nulle ou un statut inconnu : une `Mission` invalide ne peut pas exister.
   Les annotations, elles, ne sont **pas** vérifiées.
4. `frozen=True` interdit `m.statut = "terminee"` ; `replace` renvoie une copie avec le champ changé (et
   repasse par `__post_init__`).
5. `__repr__` et `__eq__` sont générés : `Mission(ident='M-1', robot='R-07', distance_km=2.5,
   statut='prevue', etapes=[])`, et deux missions aux mêmes champs sont égales.

Attention : `frozen` interdit de réaffecter `etapes`, pas de modifier la liste elle-même (`append` marche).
Pour une immuabilité complète, on utiliserait un `tuple`.
