"""Surveiller tous les carrefours d'un réseau en arbre au moindre coût."""

from collections import deque


def surveillance(n, rues, couts):
    voisins = [[] for _ in range(n)]
    for a, b in rues:
        voisins[a].append(b)
        voisins[b].append(a)
    # Ordre d'un parcours en largeur depuis 0 : chaque carrefour avant ses enfants.
    parent = [-1] * n
    ordre, vus = [], [False] * n
    file = deque([0])
    vus[0] = True
    while file:
        v = file.popleft()
        ordre.append(v)
        for w in voisins[v]:
            if not vus[w]:
                vus[w] = True
                parent[w] = v
                file.append(w)

    infini = float("inf")
    # Pour le sous-arbre de v, tout ce qui est sous v étant surveillé :
    #   pose[v]    : une borne en v ;
    #   couvert[v] : pas de borne en v, mais au moins un enfant en porte une ;
    #   attend[v]  : pas de borne en v ni chez ses enfants : v devra être surveillé par son parent.
    pose = [0] * n
    couvert = [0] * n
    attend = [0] * n
    for v in reversed(ordre):
        somme_pose, somme_libre, somme_couvert, surcout = couts[v], 0, 0, infini
        for e in voisins[v]:
            if e == parent[v]:
                continue
            somme_pose += min(pose[e], couvert[e], attend[e])
            libre = min(pose[e], couvert[e])            # e surveillé sans l'aide de v
            somme_libre += libre
            somme_couvert += couvert[e]
            surcout = min(surcout, pose[e] - libre)    # forcer une borne chez e
        pose[v] = somme_pose
        couvert[v] = somme_libre + surcout             # infini pour une feuille : aucun enfant
        attend[v] = somme_couvert
    return min(pose[0], couvert[0])
