"""L'optimiseur de la nuit de Volta."""


def table_des_jetons(montant, valeurs):
    """minimum[m] : le plus petit nombre de jetons pour payer m (None si impossible), et le dernier jeton utilisé."""
    minimum = [0] + [None] * montant
    dernier = [None] * (montant + 1)
    for m in range(1, montant + 1):
        for valeur in valeurs:
            if valeur <= m and minimum[m - valeur] is not None:
                if minimum[m] is None or minimum[m - valeur] + 1 < minimum[m]:
                    minimum[m] = minimum[m - valeur] + 1
                    dernier[m] = valeur
    return minimum, dernier


def rendre_jetons(montant, valeurs):
    """{valeur: quantité} avec le moins de jetons possible pour payer exactement montant, ou None."""
    minimum, dernier = table_des_jetons(montant, valeurs)
    if minimum[montant] is None:
        return None
    quantites = {}
    while montant > 0:
        quantites[dernier[montant]] = quantites.get(dernier[montant], 0) + 1
        montant -= dernier[montant]
    return quantites


def jetons_glouton(montant, valeurs):
    """Nombre de jetons du glouton (le plus gros jeton qui passe d'abord), ou None s'il reste un reliquat."""
    nombre = 0
    for valeur in sorted(set(valeurs), reverse=True):
        nombre += montant // valeur
        montant %= valeur
    return nombre if montant == 0 else None


def premier_contre_exemple(valeurs, limite):
    """Le plus petit montant de 1 à limite pour lequel le glouton n'est pas optimal, ou None."""
    minimum, _ = table_des_jetons(limite, valeurs)
    for montant in range(1, limite + 1):
        if minimum[montant] is not None and jetons_glouton(montant, valeurs) != minimum[montant]:
            return montant
    return None


def tournees_equilibrees(demandes, capacite):
    """(pénalité, tournées) : découpage en tournées consécutives qui minimise la somme des (capacité - charge)²."""
    if any(d <= 0 or d > capacite for d in demandes):
        raise ValueError("chaque demande doit être comprise entre 1 et la capacité")
    n = len(demandes)
    meilleur = [0] + [None] * n          # meilleur[i] : pénalité minimale pour les i premières demandes
    debut = [0] * (n + 1)                 # début de la dernière tournée dans ce meilleur découpage
    for i in range(1, n + 1):
        charge = 0
        for j in range(i, 0, -1):         # dernière tournée : demandes[j - 1:i]
            charge += demandes[j - 1]
            if charge > capacite:
                break
            cout = meilleur[j - 1] + (capacite - charge) ** 2
            if meilleur[i] is None or cout < meilleur[i]:
                meilleur[i], debut[i] = cout, j - 1
    tournees, i = [], n
    while i > 0:
        tournees.append(demandes[debut[i]:i])
        i = debut[i]
    return meilleur[n], tournees[::-1]
