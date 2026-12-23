"""Paver une zone 2ⁿ × 2ⁿ privée d'une case par des dalles en L."""


def paver(n, ligne, colonne):
    """La zone pavée : 0 sur le poteau, le numéro de la dalle partout ailleurs."""
    taille = 1 << n
    zone = [[0] * taille for _ in range(taille)]
    compteur = [0]

    def remplir(haut, gauche, cote, trou_l, trou_c):
        if cote == 1:                       # base : une seule case, le trou
            return
        moitie = cote // 2
        compteur[0] += 1
        dalle = compteur[0]
        trous = []
        for dl in (0, 1):
            for dc in (0, 1):
                h, g = haut + dl * moitie, gauche + dc * moitie
                if h <= trou_l < h + moitie and g <= trou_c < g + moitie:
                    trous.append((h, g, trou_l, trou_c))
                else:
                    # la case de ce quart qui touche le centre reçoit un morceau de la dalle centrale
                    cl = h + (moitie - 1 if dl == 0 else 0)
                    cc = g + (moitie - 1 if dc == 0 else 0)
                    zone[cl][cc] = dalle
                    trous.append((h, g, cl, cc))
        for h, g, tl, tc in trous:
            remplir(h, g, moitie, tl, tc)

    remplir(0, 0, taille, ligne, colonne)
    return zone
