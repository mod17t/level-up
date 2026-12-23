import re
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Colis:
    ident: str
    poids: float
    dimensions: tuple[int, int, int]
    priorite: int = 1

    def __post_init__(self) -> None:
        # À FAIRE : identifiant, poids, dimensions, priorité (dans cet ordre)
        pass

    # À FAIRE : la propriété volume_litres

    def urgent(self) -> "Colis":
        # À FAIRE
        return self


def ordre_de_chargement(colis: list[Colis]) -> list[Colis]:
    # À FAIRE
    return list(colis)
