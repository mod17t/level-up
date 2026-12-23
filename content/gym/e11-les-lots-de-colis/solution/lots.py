def lots(poids, charge):
    """Tous les lots différents de poids total exactement égal à charge, triés."""
    tries = sorted(poids)
    resultat, lot = [], []

    def chercher(debut, reste):
        if reste == 0:
            resultat.append(list(lot))
            return
        for i in range(debut, len(tries)):
            if tries[i] > reste:
                break                                   # trié : les suivants sont trop lourds aussi
            if i > debut and tries[i] == tries[i - 1]:
                continue                                # même poids à la même place : même lot
            lot.append(tries[i])
            chercher(i + 1, reste - tries[i])
            lot.pop()

    chercher(0, charge)
    return resultat
