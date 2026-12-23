def jours_avant_pic(charges):
    """Pour chaque minute, dans combien de minutes la charge sera strictement plus haute (0 si jamais)."""
    reponse = [0] * len(charges)
    en_attente = []          # indices sans réponse ; leurs charges décroissent du fond vers le sommet
    for i, c in enumerate(charges):
        while en_attente and charges[en_attente[-1]] < c:
            j = en_attente.pop()
            reponse[j] = i - j
        en_attente.append(i)
    return reponse
