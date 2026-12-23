def poids_max(limite):
    """Règle : le poids du colis ne dépasse pas limite."""
    def regle(colis):
        # À FAIRE
        return True
    return regle


def zones_desservies(zones):
    """Règle : la zone du colis fait partie des zones données (lues une fois)."""
    # À FAIRE
    return lambda colis: True


def toutes_ces_regles(*regles):
    """Règle : toutes les règles données acceptent le colis."""
    # À FAIRE
    return lambda colis: True


def refus(colis, regles):
    """Noms des règles qui refusent le colis, dans l'ordre du dict."""
    # À FAIRE
    return []
