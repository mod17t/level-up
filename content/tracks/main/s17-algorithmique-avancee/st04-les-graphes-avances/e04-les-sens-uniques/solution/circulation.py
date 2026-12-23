"""Zones et passages du plan de circulation des robots."""


def _etiquettes(n, rues):
    """Numéro de zone de chaque carrefour (algorithme de Kosaraju, sans récursion)."""
    voisins = [[] for _ in range(n)]
    inverses = [[] for _ in range(n)]
    for a, b in rues:
        voisins[a].append(b)
        inverses[b].append(a)

    vu, ordre = [False] * n, []
    for depart in range(n):
        if vu[depart]:
            continue
        vu[depart] = True
        pile = [(depart, iter(voisins[depart]))]
        while pile:
            sommet, suite = pile[-1]
            for v in suite:
                if not vu[v]:
                    vu[v] = True
                    pile.append((v, iter(voisins[v])))
                    break
            else:
                pile.pop()
                ordre.append(sommet)

    zone = [-1] * n
    nombre = 0
    for depart in reversed(ordre):
        if zone[depart] != -1:
            continue
        zone[depart] = nombre
        pile = [depart]
        while pile:
            s = pile.pop()
            for v in inverses[s]:
                if zone[v] == -1:
                    zone[v] = nombre
                    pile.append(v)
        nombre += 1
    return zone, nombre


def _regrouper(zone, nombre, garder):
    groupes = [[] for _ in range(nombre)]
    for carrefour, z in enumerate(zone):
        groupes[z].append(carrefour)
    return sorted(g for z, g in enumerate(groupes) if garder[z])


def zones(n, rues):
    """Les groupes de carrefours qui s'atteignent tous mutuellement."""
    zone, nombre = _etiquettes(n, rues)
    return _regrouper(zone, nombre, [True] * nombre)


def zones_sans_sortie(n, rues):
    """Les zones d'où aucune rue ne sort vers une autre zone."""
    zone, nombre = _etiquettes(n, rues)
    sort = [False] * nombre
    for a, b in rues:
        if zone[a] != zone[b]:
            sort[zone[a]] = True
    return _regrouper(zone, nombre, [not s for s in sort])


def passages_a_ouvrir(n, rues):
    """Le nombre minimal de rues à ajouter pour que tout carrefour atteigne tous les autres."""
    zone, nombre = _etiquettes(n, rues)
    if nombre <= 1:
        return 0
    entre, sort = [False] * nombre, [False] * nombre
    for a, b in rues:
        if zone[a] != zone[b]:
            sort[zone[a]] = True
            entre[zone[b]] = True
    return max(entre.count(False), sort.count(False))
