# mutant: à charge égale, l'ordre alphabétique est inversé
"""Décide si un robot peut livrer un colis sans entamer sa réserve de batterie."""

CONSOMMATION = {"plat": 1.5, "cote": 2.5, "descente": 1.0}  # % de batterie par km
RESERVE = 10  # % de batterie jamais utilisés


def peut_livrer(charge: float, distance_km: float, terrain: str = "plat") -> bool:
    """Vrai si le robot peut faire l'aller-retour (2 × distance) sans entamer la réserve.

    L'égalité pile est acceptée : un robot qui revient avec exactement la réserve livre.
    Une charge hors de [0, 100] ou un terrain inconnu lèvent ValueError.
    """
    if not 0 <= charge <= 100:
        raise ValueError(f"charge impossible : {charge}")
    if terrain not in CONSOMMATION:
        raise ValueError(f"terrain inconnu : {terrain}")
    utilisable = max(0.0, charge - RESERVE)
    return 2 * distance_km * CONSOMMATION[terrain] <= utilisable


def robots_capables(charges: dict[str, float], distance_km: float, terrain: str = "plat") -> list[str]:
    """Identifiants des robots capables de livrer, du plus chargé au moins chargé.

    À charge égale, l'ordre alphabétique des identifiants départage.
    """
    capables = [ident for ident, charge in charges.items() if peut_livrer(charge, distance_km, terrain)]
    return sorted(capables, key=lambda ident: (charges[ident], ident), reverse=True)
