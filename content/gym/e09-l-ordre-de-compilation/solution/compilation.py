import heapq


def ordre_de_compilation(modules, dependances):
    """Le plus petit ordre (alphabétique) qui respecte les dépendances, ou None s'il n'en existe pas."""
    suivants = {m: set() for m in modules}
    for avant, apres in dependances:
        suivants[avant].add(apres)              # un set : une paire répétée ne compte qu'une fois
    attend = {m: 0 for m in modules}
    for m in modules:
        for s in suivants[m]:
            attend[s] += 1
    prets = [m for m in modules if attend[m] == 0]
    heapq.heapify(prets)
    ordre = []
    while prets:
        m = heapq.heappop(prets)                # le plus petit nom compilable
        ordre.append(m)
        for s in suivants[m]:
            attend[s] -= 1
            if attend[s] == 0:
                heapq.heappush(prets, s)
    return ordre if len(ordre) == len(modules) else None
