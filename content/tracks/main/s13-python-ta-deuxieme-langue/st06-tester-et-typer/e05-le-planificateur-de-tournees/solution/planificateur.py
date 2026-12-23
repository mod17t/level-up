"""Planificateur de tournées de Volta."""

from collections.abc import Iterable
from dataclasses import dataclass, field

RESERVE = 10  # % de batterie jamais utilisés
CONSOMMATION_KM = 1.5  # % de batterie consommés par km parcouru


@dataclass(frozen=True)
class Robot:
    ident: str
    zones: frozenset[str]
    capacite_kg: float
    batterie: float

    def __post_init__(self) -> None:
        if not 0 <= self.batterie <= 100:
            raise ValueError(f"{self.ident} : batterie impossible ({self.batterie} %)")
        if self.capacite_kg <= 0:
            raise ValueError(f"{self.ident} : capacité impossible ({self.capacite_kg} kg)")


@dataclass(frozen=True)
class Colis:
    ident: str
    zone: str
    poids_kg: float
    distance_km: float
    urgent: bool = False

    def __post_init__(self) -> None:
        if self.poids_kg <= 0:
            raise ValueError(f"{self.ident} : poids impossible ({self.poids_kg} kg)")
        if self.distance_km < 0:
            raise ValueError(f"{self.ident} : distance impossible ({self.distance_km} km)")

    @property
    def consommation(self) -> float:
        """Batterie consommée par l'aller-retour, en %."""
        return 2 * self.distance_km * CONSOMMATION_KM


@dataclass
class Plan:
    affectations: dict[str, list[str]] = field(default_factory=dict)
    a_quai: dict[str, str] = field(default_factory=dict)


def planifier(robots: Iterable[Robot], colis: Iterable[Colis]) -> Plan:
    """Répartit les colis entre les robots selon les règles du ticket VOL-1200."""
    flotte = list(robots)  # parcourue une fois par colis : un générateur ne suffirait pas
    idents = [r.ident for r in flotte]
    if len(set(idents)) != len(idents):
        raise ValueError("deux robots ont le même identifiant")

    plan = Plan(affectations={ident: [] for ident in idents})
    capacite = {r.ident: r.capacite_kg for r in flotte}
    batterie = {r.ident: r.batterie for r in flotte}

    for c in sorted(colis, key=lambda c: (not c.urgent, -c.poids_kg, c.ident)):
        de_la_zone = [r for r in flotte if c.zone in r.zones]
        assez_forts = [r for r in de_la_zone if capacite[r.ident] >= c.poids_kg]
        possibles = [r for r in assez_forts if batterie[r.ident] - c.consommation >= RESERVE]
        if not possibles:
            if not de_la_zone:
                plan.a_quai[c.ident] = "zone non desservie"
            elif not assez_forts:
                plan.a_quai[c.ident] = "trop lourd"
            else:
                plan.a_quai[c.ident] = "batterie insuffisante"
            continue
        choisi = min(possibles, key=lambda r: (len(plan.affectations[r.ident]), -batterie[r.ident], r.ident))
        plan.affectations[choisi.ident].append(c.ident)
        capacite[choisi.ident] -= c.poids_kg
        batterie[choisi.ident] -= c.consommation
    return plan
