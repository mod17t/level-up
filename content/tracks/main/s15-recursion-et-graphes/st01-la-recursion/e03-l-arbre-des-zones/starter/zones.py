"""Outils sur l'arborescence des zones de livraison."""


def poids_total(zone):
    """Poids de tous les colis de la zone et de ses sous-zones."""
    total = sum(zone["colis"])
    for sous_zone in zone["sous_zones"]:
        total += poids_total(sous_zone)
    return total


def profondeur(zone):
    """Nombre de niveaux de l'arborescence (1 pour une zone sans sous-zone)."""
    return 1


def chemin_vers(zone, nom):
    """Noms de la racine jusqu'à la zone `nom`, ou None."""
    return None


def zones_vides(zone):
    """Noms des zones sans aucun colis, sous-zones comprises, de haut en bas."""
    return []
