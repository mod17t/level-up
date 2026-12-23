"""Tirages au sort du contrôle qualité."""


def echantillon(flux, k, rng):
    """k éléments du flux tirés au sort sans remise, en une seule lecture."""
    if k < 0:
        raise ValueError("la taille de l'échantillon ne peut pas être négative")
    garde = []
    for i, x in enumerate(flux):
        if i < k:
            garde.append(x)
        else:
            j = rng.randrange(i + 1)
            if j < k:
                garde[j] = x
    return garde


def melanger(elements, rng):
    """Une nouvelle liste : les mêmes éléments dans un ordre tiré au sort."""
    t = list(elements)
    for i in range(len(t) - 1, 0, -1):
        j = rng.randrange(i + 1)
        t[i], t[j] = t[j], t[i]
    return t
