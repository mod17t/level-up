from collections import deque


def pas_jusqu_au_quai(plan):
    """Nombre minimal de pas du robot jusqu'à un quai, ou -1."""
    hauteur = len(plan)
    largeur = len(plan[0]) if hauteur else 0
    depart = next(((l, c) for l in range(hauteur) for c in range(largeur) if plan[l][c] == "R"), None)
    if depart is None:
        return -1
    distance = {depart: 0}
    file = deque([depart])
    while file:
        l, c = file.popleft()
        if plan[l][c] == "Q":
            return distance[(l, c)]
        for nl, nc in ((l + 1, c), (l - 1, c), (l, c + 1), (l, c - 1)):
            if 0 <= nl < hauteur and 0 <= nc < largeur and plan[nl][nc] != "#" and (nl, nc) not in distance:
                distance[(nl, nc)] = distance[(l, c)] + 1     # marquée dès l'ajout : jamais deux fois dans la file
                file.append((nl, nc))
    return -1
