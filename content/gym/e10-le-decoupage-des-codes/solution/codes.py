def moins_de_segments(code, segments):
    """Le nombre minimal de segments qui reconstituent code, 0 s'il est vide, -1 si c'est impossible."""
    connus = set(segments)
    plus_long = max((len(s) for s in connus), default=0)
    infini = float("inf")
    meilleur = [0] + [infini] * len(code)      # meilleur[i] : minimum pour code[:i]
    for i in range(1, len(code) + 1):
        for longueur in range(1, min(plus_long, i) + 1):
            if code[i - longueur:i] in connus and meilleur[i - longueur] + 1 < meilleur[i]:
                meilleur[i] = meilleur[i - longueur] + 1
    return meilleur[-1] if meilleur[-1] != infini else -1
