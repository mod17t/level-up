"""Zones et passages du plan de circulation des robots."""


def zones(n, rues):
    """Les groupes de carrefours qui s'atteignent tous mutuellement."""
    raise NotImplementedError


def zones_sans_sortie(n, rues):
    """Les zones d'où aucune rue ne sort vers une autre zone."""
    raise NotImplementedError


def passages_a_ouvrir(n, rues):
    """Le nombre minimal de rues à ajouter pour que tout carrefour atteigne tous les autres."""
    raise NotImplementedError
