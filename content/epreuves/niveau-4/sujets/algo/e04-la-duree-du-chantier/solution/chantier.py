def planning(durees, avant):
    """Ordre topologique (Kahn), puis deux passes : au plus tôt dans l'ordre, au plus tard à l'envers."""
    suivantes = {t: set() for t in durees}
    for a, b in avant:
        suivantes[a].add(b)  # un ensemble : une contrainte répétée ne compte qu'une fois
    attente = {t: 0 for t in durees}
    for a in durees:
        for b in suivantes[a]:
            attente[b] += 1

    ordre = [t for t in durees if attente[t] == 0]
    for t in ordre:  # la liste grandit pendant le parcours : c'est la file de Kahn
        for b in suivantes[t]:
            attente[b] -= 1
            if attente[b] == 0:
                ordre.append(b)
    if len(ordre) < len(durees):
        return None

    # Au plus tôt : une tâche commence quand la dernière de ses préalables finit.
    debut = {t: 0 for t in durees}
    for t in ordre:
        fin = debut[t] + durees[t]
        for b in suivantes[t]:
            debut[b] = max(debut[b], fin)
    total = max((debut[t] + durees[t] for t in durees), default=0)

    # Au plus tard : une tâche doit finir avant que la première de ses suivantes ne doive commencer.
    fin_tard = {}
    for t in reversed(ordre):
        fin_tard[t] = min((fin_tard[b] - durees[b] for b in suivantes[t]), default=total)
    critiques = sorted(t for t in durees if fin_tard[t] - durees[t] == debut[t])
    return (total, critiques)
