"""Relier un quartier au moindre coût."""


def arbre_couvrant(n, liaisons):
    parent = list(range(n))
    taille = [1] * n

    def trouver(x):
        racine = x
        while parent[racine] != racine:
            racine = parent[racine]
        while parent[x] != racine:
            parent[x], x = racine, parent[x]
        return racine

    groupes = n
    total, retenues = 0, []
    for liaison in sorted(liaisons, key=lambda l: l[2]):   # par coût, et non par premier carrefour
        if groupes == 1:
            break
        ra, rb = trouver(liaison[0]), trouver(liaison[1])
        if ra == rb:
            continue                       # déjà reliés : la liaison fermerait un cycle
        if taille[ra] < taille[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        taille[ra] += taille[rb]
        groupes -= 1
        total += liaison[2]
        retenues.append(liaison)
    return (total, retenues) if groupes == 1 else None
