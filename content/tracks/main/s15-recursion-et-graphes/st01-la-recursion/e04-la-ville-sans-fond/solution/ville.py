"""Outils sur des arborescences de zones de n'importe quelle profondeur."""


def _de_haut_en_bas(racine):
    """(zone, niveau, parent) pour chaque zone : une zone, puis ses sous-zones dans l'ordre."""
    pile = [(racine, 1, None)]
    while pile:
        zone, niveau, parent = pile.pop()
        yield zone, niveau, parent
        for s in reversed(zone["sous_zones"]):  # empilées à l'envers : la première ressort d'abord
            pile.append((s, niveau + 1, zone))


def resume(zone):
    total = {"zones": 0, "colis": 0, "poids": 0.0, "profondeur": 0}
    for z, niveau, _ in _de_haut_en_bas(zone):
        total["zones"] += 1
        total["colis"] += len(z["colis"])
        total["poids"] += sum(z["colis"])
        total["profondeur"] = max(total["profondeur"], niveau)
    return total


def zone_la_plus_profonde(zone):
    meilleur_niveau, meilleur_nom = 0, None
    for z, niveau, _ in _de_haut_en_bas(zone):
        if niveau > meilleur_niveau:  # strict : à égalité, la première rencontrée reste
            meilleur_niveau, meilleur_nom = niveau, z["nom"]
    return meilleur_nom


def chemin_vers(zone, nom):
    parents = {}  # id(zone) → zone parente : un dict n'est pas hachable, on retient son identité
    for z, _, parent in _de_haut_en_bas(zone):
        parents[id(z)] = parent
        if z["nom"] == nom:
            chemin = []
            while z is not None:
                chemin.append(z["nom"])
                z = parents[id(z)]
            return chemin[::-1]
    return None
