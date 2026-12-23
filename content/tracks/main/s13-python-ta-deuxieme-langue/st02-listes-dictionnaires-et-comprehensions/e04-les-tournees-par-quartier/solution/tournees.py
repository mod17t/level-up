from collections import defaultdict

CHARGE_MAX = 25


def preparer(colis: list[dict]) -> dict:
    """Colis transportables groupés par quartier, et colis trop lourds."""
    trop_lourds = sorted(c["id"] for c in colis if c["poids"] > CHARGE_MAX)

    groupes = defaultdict(list)
    for c in colis:
        if c["poids"] <= CHARGE_MAX:
            groupes[c["quartier"]].append(c)

    quartiers = [
        {
            "quartier": nom,
            "colis": [c["id"] for c in sorted(lot, key=lambda c: (-c["priorite"], c["id"]))],
            "poids": round(sum(c["poids"] for c in lot), 2),
        }
        for nom, lot in groupes.items()
    ]
    quartiers.sort(key=lambda q: (-q["poids"], q["quartier"]))
    return {"quartiers": quartiers, "trop_lourds": trop_lourds}
