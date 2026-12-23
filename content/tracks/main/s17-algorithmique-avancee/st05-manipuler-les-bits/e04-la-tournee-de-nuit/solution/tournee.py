"""La tournée de nuit : le plus court circuit qui passe par chaque arrêt."""


def plus_courte_tournee(distances):
    """(longueur, ordre) de la plus courte tournée qui part du dépôt 0, passe par chaque arrêt et y revient."""
    n = len(distances)
    if n == 0:
        raise ValueError("aucun arrêt")
    if n == 1:
        return 0, [0]
    infini = float("inf")
    tout = (1 << n) - 1
    # meilleur[masque][dernier] : plus court chemin depuis 0 qui visite exactement masque et finit en dernier
    meilleur = [[infini] * n for _ in range(1 << n)]
    precedent = [[-1] * n for _ in range(1 << n)]
    meilleur[1][0] = 0
    for masque in range(1, 1 << n, 2):            # le dépôt (bit 0) est toujours dans le masque
        ligne = meilleur[masque]
        for dernier in range(n):
            longueur = ligne[dernier]
            if longueur == infini:
                continue
            d = distances[dernier]
            for suivant in range(1, n):
                if masque >> suivant & 1:
                    continue
                suite = masque | 1 << suivant
                candidat = longueur + d[suivant]
                if candidat < meilleur[suite][suivant]:
                    meilleur[suite][suivant] = candidat
                    precedent[suite][suivant] = dernier
    longueur, dernier = min((meilleur[tout][a] + distances[a][0], a) for a in range(1, n))
    ordre, masque = [], tout
    while dernier != -1:
        ordre.append(dernier)
        dernier, masque = precedent[masque][dernier], masque ^ (1 << dernier)
    return longueur, ordre[::-1]
