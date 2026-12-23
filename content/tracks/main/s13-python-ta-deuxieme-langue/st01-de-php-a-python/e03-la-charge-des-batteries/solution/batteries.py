def rapport_batteries(releves: list[dict]) -> dict:
    """Résumé des relevés de batterie : moyenne, robots faibles, nombre de pleins."""
    if not releves:
        return {"moyenne": None, "faibles": [], "pleins": 0}

    total = 0.0
    faibles = set()
    pleins = 0
    for r in releves:
        charge = r["charge"]
        if not 0 <= charge <= 100:
            raise ValueError(f"charge hors limites : {r['robot']}")
        total += charge
        if charge < 20:
            faibles.add(r["robot"])
        if charge == 100:
            pleins += 1

    return {
        "moyenne": round(total / len(releves), 1),
        "faibles": sorted(faibles),
        "pleins": pleins,
    }
