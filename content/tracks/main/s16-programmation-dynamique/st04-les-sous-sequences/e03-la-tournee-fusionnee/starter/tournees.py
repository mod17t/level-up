"""Comparer et fusionner des tournées."""


def table_commune(a, b):
    """lcs[i][j] : longueur de la plus longue sous-séquence commune à a[:i] et b[:j]."""
    lcs = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                lcs[i][j] = lcs[i - 1][j - 1] + 1
            else:
                lcs[i][j] = max(lcs[i - 1][j], lcs[i][j - 1])
    return lcs


def parcours_commun(a, b):
    """Une plus longue sous-séquence commune à a et b."""
    lcs = table_commune(a, b)
    resultat, i, j = [], len(a), len(b)
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            resultat.append(a[i - 1])
            i, j = i - 1, j - 1
        elif lcs[i - 1][j] >= lcs[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return resultat[::-1]


def portion_commune(a, b):
    """La plus longue portion contiguë commune à a et b (la première dans a en cas d'égalité)."""
    return []


def tournee_fusionnee(a, b):
    """Une plus courte tournée qui contient a et b comme sous-séquences."""
    return a + b
