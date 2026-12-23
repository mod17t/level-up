import math
import re
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Colis:
    ident: str
    poids: float
    dimensions: tuple[int, int, int]
    priorite: int = 1

    def __post_init__(self) -> None:
        if not isinstance(self.ident, str) or not re.fullmatch(r"C-\d+", self.ident):
            raise ValueError("identifiant invalide")
        if not 0 < self.poids <= 25:
            raise ValueError("poids invalide")
        if (
            not isinstance(self.dimensions, tuple)
            or len(self.dimensions) != 3
            or not all(isinstance(d, int) and not isinstance(d, bool) and d > 0 for d in self.dimensions)
        ):
            raise ValueError("dimensions invalides")
        if self.priorite not in (1, 2, 3):
            raise ValueError("priorité invalide")

    @property
    def volume_litres(self) -> float:
        return round(math.prod(self.dimensions) / 1000, 1)

    def urgent(self) -> "Colis":
        return replace(self, priorite=3)


def ordre_de_chargement(colis: list[Colis]) -> list[Colis]:
    return sorted(colis, key=lambda c: (-c.priorite, -c.volume_litres, c.ident))
