CHARGE_MAX = 25


def preparer(colis: list[dict]) -> dict:
    """Colis transportables groupés par quartier, et colis trop lourds."""
    return {"quartiers": [], "trop_lourds": []}
