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
            # À compléter : élaguer, choisir, explorer, annuler.

    explorer(0, capacite)
    return resultats


def meilleur_chargement(colis, capacite):
    """Le chargement le plus lourd qui tient ; à égalité, le moins de colis, puis le premier trouvé."""
    return []
