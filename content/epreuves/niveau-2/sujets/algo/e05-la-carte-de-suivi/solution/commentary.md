**Des puissances** : chaque niveau coupe le côté en deux, donc une ligne compte 2^zoom tuiles, et la carte
2^zoom × 2^zoom = 4^zoom tuiles. Au niveau 31, 4³¹ = 2⁶² tient encore dans un entier PHP.

**Un logarithme, compté en doublements** : le côté d'une tuile vaut `largeur / 2^zoom`. On cherche le plus petit
zoom tel que `largeur / 2^zoom ≤ precision`, soit `2^zoom ≥ largeur / precision` : c'est le logarithme en base 2 de
`largeur / precision`, arrondi vers le haut. On le calcule en comptant les doublements, au plus une soixantaine.

**Pourquoi pas `ceil(log(...))`** : `log` travaille en nombres à virgule. Avec une largeur de 2⁶⁰ + 1 mètres et une
précision de 1 mètre, la division donne 2⁶⁰ tout rond, et le zoom trouvé est trop petit d'un niveau.
