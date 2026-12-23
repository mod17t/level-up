- Les trois premières méthodes ont la même forme : une variable, une boucle, un appel à la fonction reçue. Tout ce qui
  était propre à un usage est parti dans le paramètre.
- `reduire` fait avancer une seule variable, `absorbe`. Elle vaut `depart` avant le premier tour : pour une liste vide,
  la boucle ne tourne pas et c'est `depart` qui sort, sans cas particulier.
- L'ordre des arguments compte : `etape.apply(absorbe, x)`, l'absorbé d'abord. Quand les deux types sont égaux, le
  compilateur ne peut pas repérer une inversion, et une addition la cache. Une soustraction la révèle.
- `transformer` pourrait s'écrire avec `reduire`, en partant d'une liste vide. Mais si chaque étape copiait la liste
  pour en faire une nouvelle, 300 000 éléments coûteraient des dizaines de milliards de copies. Une `ArrayList` locale,
  que personne d'autre ne connaît, évite ce prix sans danger.
- `tous` s'arrête au premier échec. Avec `reduire`, on écrirait
  `reduire(elements, true, (ok, x) -> ok && garde.test(x))` : même réponse, mais la boucle va jusqu'au bout.
- `produit` part de 1.0, l'élément neutre de la multiplication. Avec 0.0, tout produit vaudrait 0.
