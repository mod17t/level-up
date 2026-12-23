import math

STATUTS = {"livre": "livres", "echec": "echecs"}


def _lire(ligne: str):
    """(robot, compteur, km) pour une ligne valide, None sinon."""
    champs = [c.strip() for c in ligne.split(";")]
    if len(champs) != 4:
        return None
    robot, _horodatage, statut, distance = champs
    if not robot or statut not in STATUTS:
        return None
    try:
        km = float(distance)
    except ValueError:
        return None
    if not (km >= 0 and math.isfinite(km)):  # refuse aussi nan et inf
        return None
    return robot, STATUTS[statut], km


def resumer(lignes: list[str]) -> dict:
    """Résumé des journaux de mission : totaux par robot et lignes invalides."""
    totaux = {}
    invalides = []
    for numero, ligne in enumerate(lignes, start=1):
        texte = ligne.strip()
        if not texte or texte.startswith("#"):
            continue
        lu = _lire(texte)
        if lu is None:
            invalides.append(numero)
            continue
        robot, compteur, km = lu
        if robot not in totaux:
            totaux[robot] = {"livres": 0, "echecs": 0, "km": 0.0}
        totaux[robot][compteur] += 1
        totaux[robot]["km"] += km
    robots = {r: {**totaux[r], "km": round(totaux[r]["km"], 2)} for r in sorted(totaux)}
    return {"robots": robots, "invalides": invalides}
