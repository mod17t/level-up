from dataclasses import dataclass


@dataclass
class Robot:
    ident: str
    charge: float
    zone: str
    en_mission: bool = False


class Flotte:
    """Les robots de Volta, manipulables comme une collection."""
