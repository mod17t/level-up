from dataclasses import dataclass

CHARGE_MIN_MISSION = 30


@dataclass
class Robot:
    ident: str
    charge: float
    zone: str
    en_mission: bool = False


class Flotte:
    """Les robots de Volta, manipulables comme une collection."""

    def __init__(self, robots=()) -> None:
        self._robots: dict[str, Robot] = {}
        for robot in robots:
            self.ajouter(robot)

    def ajouter(self, robot: Robot) -> None:
        if robot.ident in self._robots:
            raise ValueError(f"robot en double : {robot.ident}")
        self._robots[robot.ident] = robot

    def retirer(self, ident: str) -> Robot:
        return self._robots.pop(ident)

    def __len__(self) -> int:
        return len(self._robots)

    def __iter__(self):
        for ident in sorted(self._robots):
            yield self._robots[ident]

    def __getitem__(self, ident: str) -> Robot:
        return self._robots[ident]

    def __contains__(self, valeur) -> bool:
        if isinstance(valeur, Robot):
            valeur = valeur.ident
        return isinstance(valeur, str) and valeur in self._robots

    def disponibles(self, zone=None, charge_min=CHARGE_MIN_MISSION) -> list[Robot]:
        choisis = [
            r for r in self._robots.values()
            if not r.en_mission and r.charge >= charge_min and (zone is None or r.zone == zone)
        ]
        return sorted(choisis, key=lambda r: (-r.charge, r.ident))

    def affecter(self, ident: str) -> None:
        robot = self._robots[ident]
        if robot.en_mission or robot.charge < CHARGE_MIN_MISSION:
            raise RuntimeError(f"robot indisponible : {ident}")
        robot.en_mission = True

    def __repr__(self) -> str:
        n = len(self._robots)
        en_mission = sum(1 for r in self._robots.values() if r.en_mission)
        return f"Flotte({n} robot{'s' if n > 1 else ''}, {en_mission} en mission)"
