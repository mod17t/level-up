"""Droits des badges des robots, codés sur des bits."""

DROITS = ["quai", "tapis", "froid", "nuit", "hauteur", "colis lourds", "douane", "atelier"]


def masque(noms):
    """Le masque qui contient ces droits (le droit DROITS[i] est le bit i)."""
    m = 0
    for nom in noms:
        m |= 1 << DROITS.index(nom)
    return m


def noms(m):
    """Les droits présents dans le masque, dans l'ordre de DROITS."""
    if m < 0 or m >> len(DROITS):
        raise ValueError(f"masque invalide : {m}")
    return [nom for i, nom in enumerate(DROITS) if m >> i & 1]


def plus_petite_equipe(badges, exiges):
    """Les numéros d'une plus petite équipe de robots qui, ensemble, ont tous les droits exigés."""
    but = masque(exiges)
    n = len(badges)
    droits = [masque(b) for b in badges]
    union = [0] * (1 << n)
    meilleure = None
    for equipe in range(1 << n):
        if equipe:
            bas = equipe & -equipe
            union[equipe] = union[equipe ^ bas] | droits[bas.bit_length() - 1]
        if (union[equipe] & but) == but and (meilleure is None or equipe.bit_count() < meilleure.bit_count()):
            meilleure = equipe
    if meilleure is None:
        return None
    return [r for r in range(n) if meilleure >> r & 1]
