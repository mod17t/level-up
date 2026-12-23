def rapport_batteries(releves: list[dict]) -> dict:
    """Résumé des relevés de batterie : moyenne, robots faibles, nombre de pleins."""
    # À FAIRE : aucun relevé

    total = 0.0
    faibles = []
    pleins = 0
    for r in releves:
        charge = r["charge"]
        # À FAIRE : vérifier les limites de la charge

        total += charge
        # À FAIRE : faibles et pleins

    return {
        "moyenne": round(total / len(releves), 1),
        "faibles": faibles,
        "pleins": pleins,
    }
