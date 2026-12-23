"""Lecture des étiquettes de colis dont les codes de zone sont collés."""
from functools import cache


def lectures(etiquette, codes):
    """Nombre de façons de découper l'étiquette en codes connus."""
    connus = set(codes)
    longueurs = sorted({len(code) for code in connus})

    @cache
    def depuis(i):
        if i == len(etiquette):
            return 1
        total = 0
        for n in longueurs:
            if i + n <= len(etiquette) and etiquette[i:i + n] in connus:
                total += depuis(i + n)
        return total

    return depuis(0)


def lecture_la_plus_courte(etiquette, codes):
    """Le découpage en moins de codes possible (le plus petit dans l'ordre des listes en cas d'égalité), ou None."""
    connus = set(codes)
    longueurs = sorted({len(code) for code in connus})

    @cache
    def depuis(i):
        if i == len(etiquette):
            return ()
        meilleur = None
        for n in longueurs:
            morceau = etiquette[i:i + n]
            if i + n > len(etiquette) or morceau not in connus:
                continue
            suite = depuis(i + n)
            if suite is None:
                continue
            candidat = (morceau,) + suite
            if meilleur is None or (len(candidat), candidat) < (len(meilleur), meilleur):
                meilleur = candidat
        return meilleur

    resultat = depuis(0)
    return None if resultat is None else list(resultat)
