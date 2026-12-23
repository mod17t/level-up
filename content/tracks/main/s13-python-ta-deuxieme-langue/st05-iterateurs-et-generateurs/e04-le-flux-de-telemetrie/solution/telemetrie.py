def _nombre(texte):
    try:
        valeur = float(texte)
    except ValueError:
        return None
    return valeur if valeur == valeur else None  # nan n'est égal à rien, pas même à lui-même


def lire_trames(lignes):
    """Les trames valides (robot, heure, charge, vitesse), au fil du flux."""
    for ligne in lignes:
        ligne = ligne.strip()
        if not ligne or ligne.startswith("#"):
            continue
        champs = [c.strip() for c in ligne.split(";")]
        if len(champs) != 4:
            continue
        robot, heure, charge, vitesse = champs
        charge, vitesse = _nombre(charge), _nombre(vitesse)
        if not robot or not heure or charge is None or vitesse is None:
            continue
        if not 0 <= charge <= 100 or vitesse < 0:
            continue
        yield robot, heure, charge, vitesse


def alertes(trames, seuil=20, vitesse_max=6.0):
    """Les alertes (type, robot, heure), une par épisode."""
    batterie_basse = {}
    trop_rapide = {}
    for robot, heure, charge, vitesse in trames:
        basse = charge < seuil
        if basse and not batterie_basse.get(robot, False):
            yield "batterie", robot, heure
        batterie_basse[robot] = basse

        rapide = vitesse > vitesse_max
        if rapide and not trop_rapide.get(robot, False):
            yield "vitesse", robot, heure
        trop_rapide[robot] = rapide


def resume(trames):
    """robot → nombre de trames et charge minimale."""
    par_robot = {}
    for robot, _heure, charge, _vitesse in trames:
        if robot not in par_robot:
            par_robot[robot] = {"trames": 0, "charge_min": charge}
        par_robot[robot]["trames"] += 1
        par_robot[robot]["charge_min"] = min(par_robot[robot]["charge_min"], charge)
    return {r: par_robot[r] for r in sorted(par_robot)}
