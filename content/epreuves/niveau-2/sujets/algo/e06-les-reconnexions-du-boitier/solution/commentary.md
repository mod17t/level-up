**Deux régimes** : tant qu'elles restent sous le plafond, les attentes valent `premiere × 2^(k − 1)` ; ensuite,
elles valent toutes le plafond. Le nombre d'attentes qui doublent est un logarithme : il faut environ
log₂(plafond / premiere) doublements pour atteindre le plafond, soit une vingtaine au plus pour 1 000 000 de secondes.

**Une somme de puissances de 2** : 2 + 4 + 8 + 16 + 32 = 2 × (1 + 2 + 4 + 8 + 16) = 2 × (2⁵ − 1) = 62. La boucle sur
les attentes qui doublent ne fait qu'une vingtaine de tours ; le reste, `(echecs − doublées) × plafond`, est une
multiplication. Une boucle sur les 10¹² échecs ne finirait pas.

**Pas de puissance géante** : calculer `2 ** ($echec - 1)` pour un millième échec donne un nombre à virgule
gigantesque (ou infini) ; on s'arrête de doubler dès que le plafond est atteint.

**Les bornes** : une attente qui tombe pile sur le plafond reste le plafond ; un plafond égal à la première attente
donne des attentes toutes égales.
