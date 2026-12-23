def poids_max(limite):
    """Règle : le poids du colis ne dépasse pas limite."""
    def regle(colis):
        return colis["poids"] <= limite
    return regle


def zones_desservies(zones):
    """Règle : la zone du colis fait partie des zones données (lues une fois)."""
    autorisees = frozenset(zones)
    return lambda colis: colis["zone"] in autorisees


def toutes_ces_regles(*regles):
    """Règle : toutes les règles données acceptent le colis."""
    return lambda colis: all(regle(colis) for regle in regles)


def refus(colis, regles):
    """Noms des règles qui refusent le colis, dans l'ordre du dict."""
    return [nom for nom, regle in regles.items() if not regle(colis)]
