from collections import defaultdict
from datetime import datetime

SEUIL_BAS = 15
CHUTE_MAX = 30


def lire(ligne):
    """(horodatage, robot, batterie), ou None si la ligne est abîmée."""
    morceaux = ligne.split()
    try:
        horodatage = datetime.fromisoformat(morceaux[0])
    except ValueError:
        return None
    if horodatage.tzinfo is None:
        return None
    champs = dict(m.split("=", 1) for m in morceaux[1:] if "=" in m)
    robot, batterie = champs.get("robot"), champs.get("batterie")
    if not robot or batterie is None or not (batterie.isascii() and batterie.isdigit()) or int(batterie) > 100:
        return None
    return horodatage, robot, int(batterie)


def analyser(lignes):
    par_robot = defaultdict(list)
    rejetees = []
    for numero, ligne in enumerate(lignes, start=1):
        if not ligne.strip():
            continue
        releve = lire(ligne)
        if releve is None:
            rejetees.append(numero)
            continue
        horodatage, robot, batterie = releve
        par_robot[robot].append((horodatage, numero, batterie))

    robots = {}
    for robot, releves in par_robot.items():
        releves.sort()  # par horodatage, puis par position dans le fichier
        niveaux = [b for _, _, b in releves]
        chute = any(avant - apres > CHUTE_MAX for avant, apres in zip(niveaux, niveaux[1:]))
        robots[robot] = {
            "releves": len(niveaux),
            "minimum": min(niveaux),
            "derniere": niveaux[-1],
            "a_surveiller": niveaux[-1] < SEUIL_BAS or chute,
        }
    return {"robots": robots, "rejetees": rejetees}
