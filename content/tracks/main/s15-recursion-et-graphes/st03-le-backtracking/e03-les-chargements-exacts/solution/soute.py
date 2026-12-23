"""Chargement des soutes des robots."""


def chargements_exacts(colis, capacite):
    """Tous les chargements dont le poids vaut exactement la capacité."""
    resultats, choisis = [], []

    def explorer(i, reste):
        if reste == 0:
            resultats.append(list(choisis))
            return
        for j in range(i, len(colis)):
            ident, poids = colis[j]
            if poids > reste:
                continue  # élagage : ce colis ne tient pas (les suivants peuvent encore tenir)
            choisis.append(ident)
            explorer(j + 1, reste - poids)
            choisis.pop()

    explorer(0, capacite)
    return resultats


def meilleur_chargement(colis, capacite):
    """Le chargement le plus lourd qui tient ; à égalité, le moins de colis, puis le premier trouvé."""
    meilleur = {"cle": (0, 0), "idents": []}
    choisis = []

    def explorer(i, charge):
        cle = (charge, -len(choisis))
        if cle > meilleur["cle"]:  # strict : à égalité, le premier trouvé reste
            meilleur["cle"], meilleur["idents"] = cle, list(choisis)
        for j in range(i, len(colis)):
            ident, poids = colis[j]
            if charge + poids > capacite:
                continue
            choisis.append(ident)
            explorer(j + 1, charge + poids)
            choisis.pop()

    explorer(0, 0)
    return meilleur["idents"]
