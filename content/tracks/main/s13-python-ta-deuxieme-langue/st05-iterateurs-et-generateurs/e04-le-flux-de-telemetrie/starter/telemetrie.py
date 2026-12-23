def lire_trames(lignes):
    """Les trames valides (robot, heure, charge, vitesse), au fil du flux."""
    return iter(())


def alertes(trames, seuil=20, vitesse_max=6.0):
    """Les alertes (type, robot, heure), une par épisode."""
    return iter(())


def resume(trames):
    """robot → nombre de trames et charge minimale."""
    return {}
