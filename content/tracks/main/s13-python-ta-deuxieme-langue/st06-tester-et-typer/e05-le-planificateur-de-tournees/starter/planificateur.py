"""Planificateur de tournées de Volta."""

from dataclasses import dataclass, field

RESERVE = 10  # % de batterie jamais utilisés
CONSOMMATION_KM = 1.5  # % de batterie consommés par km parcouru


@dataclass(frozen=True)
class Robot:
    ident: str
    zones: frozenset[str]
    capacite_kg: float
    batterie: float


@dataclass(frozen=True)
class Colis:
    ident: str
    zone: str
    poids_kg: float
    distance_km: float
    urgent: bool = False


@dataclass
class Plan:
    affectations: dict[str, list[str]] = field(default_factory=dict)
    a_quai: dict[str, str] = field(default_factory=dict)


def planifier(robots, colis):
    """Répartit les colis entre les robots selon les règles du ticket VOL-1200."""
    return Plan()
