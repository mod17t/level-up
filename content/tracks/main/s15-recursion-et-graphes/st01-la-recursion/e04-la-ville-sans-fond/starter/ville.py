"""Outils sur des arborescences de zones de n'importe quelle profondeur."""


def resume(zone):
    return {"zones": 0, "colis": 0, "poids": 0.0, "profondeur": 0}


def zone_la_plus_profonde(zone):
    return zone["nom"]


def chemin_vers(zone, nom):
    return None
