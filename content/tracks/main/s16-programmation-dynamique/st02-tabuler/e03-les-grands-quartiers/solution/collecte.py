"""Collecte des colis dans les grands quartiers."""

MOUVEMENTS = (("d", 0, 1), ("b", 1, 0), ("x", 1, 1))


def table_des_colis(plan):
    """meilleur[i][j] : le plus de colis ramassables depuis (i, j) jusqu'à l'arrivée, ou None."""
    h, l = len(plan), len(plan[0])
    meilleur = [[None] * (l + 1) for _ in range(h + 1)]
    for i in range(h - 1, -1, -1):
        for j in range(l - 1, -1, -1):
            if plan[i][j] == "#":
                continue
            ici = 1 if plan[i][j] == "c" else 0
            if (i, j) == (h - 1, l - 1):
                meilleur[i][j] = ici
                continue
            suites = [meilleur[i + di][j + dj] for _, di, dj in MOUVEMENTS]
            suites = [v for v in suites if v is not None]
            if suites:
                meilleur[i][j] = ici + max(suites)
    return meilleur


def colis_max(plan):
    """Le plus grand nombre de colis ramassés sur un trajet, ou None s'il n'y a aucun trajet."""
    return table_des_colis(plan)[0][0]


def trajet_le_plus_riche(plan):
    """Les mouvements (d, b, x) d'un trajet qui ramasse colis_max colis, ou None."""
    meilleur = table_des_colis(plan)
    if meilleur[0][0] is None:
        return None
    h, l = len(plan), len(plan[0])
    i, j, mouvements = 0, 0, []
    while (i, j) != (h - 1, l - 1):
        reste = meilleur[i][j] - (1 if plan[i][j] == "c" else 0)
        for lettre, di, dj in MOUVEMENTS:
            if meilleur[i + di][j + dj] == reste:
                mouvements.append(lettre)
                i, j = i + di, j + dj
                break
    return "".join(mouvements)
