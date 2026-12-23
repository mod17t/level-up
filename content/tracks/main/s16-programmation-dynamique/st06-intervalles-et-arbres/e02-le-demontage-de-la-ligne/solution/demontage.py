"""Démonter une ligne de bornes pour le plus grand gain."""


def demontage(valeurs):
    n = len(valeurs)
    v = [1] + list(valeurs) + [1]        # deux bornes fictives de valeur 1 aux bouts
    # gain[i][j] : meilleur gain pour démonter toutes les bornes strictement entre i et j (indices de v),
    # i et j restant en place ; dernier[i][j] : la borne démontée en dernier dans ce morceau.
    gain = [[0] * (n + 2) for _ in range(n + 2)]
    dernier = [[0] * (n + 2) for _ in range(n + 2)]
    for longueur in range(2, n + 2):
        for i in range(0, n + 2 - longueur):
            j = i + longueur
            bords = v[i] * v[j]
            ligne_i, meilleur, choix = gain[i], -1, 0
            for k in range(i + 1, j):
                # k démontée en dernier : ses voisines sont alors i et j ; les deux côtés sont indépendants
                total = ligne_i[k] + gain[k][j] + bords * v[k]
                if total > meilleur:
                    meilleur, choix = total, k
            gain[i][j], dernier[i][j] = meilleur, choix
    ordre = []
    a_faire = [(0, n + 1)]
    while a_faire:                        # ordre(i, j) = ordre(i, k) + ordre(k, j) + [k], écrit à l'envers
        i, j = a_faire.pop()
        if j - i < 2:
            continue
        k = dernier[i][j]
        ordre.append(k - 1)
        a_faire.append((i, k))
        a_faire.append((k, j))
    ordre.reverse()
    return gain[0][n + 1], ordre
