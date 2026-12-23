"""Outils sur l'arborescence des zones de livraison."""


def poids_total(zone):
    """Poids de tous les colis de la zone et de ses sous-zones."""
    total = sum(zone["colis"])
    for sous_zone in zone["sous_zones"]:
        total += poids_total(sous_zone)
    return total


def nombre_de_colis(zone):
    return len(zone["colis"]) + sum(nombre_de_colis(s) for s in zone["sous_zones"])


def profondeur(zone):
    """Nombre de niveaux de l'arborescence (1 pour une zone sans sous-zone)."""
    return 1 + max((profondeur(s) for s in zone["sous_zones"]), default=0)


def chemin_vers(zone, nom):
    """Noms de la racine jusqu'à la zone `nom`, ou None."""
    if zone["nom"] == nom:
        return [nom]
    for s in zone["sous_zones"]:
        trouve = chemin_vers(s, nom)
        if trouve is not None:
            return [zone["nom"]] + trouve
    return None


def zones_vides(zone):
    """Noms des zones sans aucun colis, sous-zones comprises, de haut en bas."""
    vides = [zone["nom"]] if nombre_de_colis(zone) == 0 else []
    for s in zone["sous_zones"]:
        vides += zones_vides(s)
    return vides
