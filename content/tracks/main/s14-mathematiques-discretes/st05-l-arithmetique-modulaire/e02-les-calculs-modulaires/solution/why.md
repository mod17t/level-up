La boucle fait un tour par bit de e, soit ⌊log₂ e⌋ + 1 tours (60 pour 10¹⁸), avec au plus deux multiplications
modulo m par tour. Elle conserve l'invariant « résultat × base^e ≡ a^(e de départ) (mod m) » : si e est pair,
base^e = (base²)^(e/2) ; s'il est impair, base^e = base × (base²)^((e−1)/2), et le facteur base passe dans le
résultat. L'invariant est vrai au départ (résultat = 1, base = a) ; quand e vaut 0, il dit que le résultat est
congru à a^(e de départ). La boucle termine car e diminue strictement à chaque tour.
