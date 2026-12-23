- La file des horodatages est un tableau indexé de `head` à `tail - 1`. On ajoute en queue (`tail++`), on retire en
  tête (`unset`, `head++`), sans jamais renuméroter.
- Après chaque ajout, on retire tous les horodatages **sortis** de la fenêtre : ceux qui sont strictement avant
  `t - fenêtre + 1`. Comme les horodatages arrivent dans l'ordre, les sortants sont tous en tête.
- La boucle `while` peut retirer beaucoup d'éléments en un appel (le test du « trou de plusieurs heures »), mais
  chaque horodatage n'est retiré qu'une fois : sur n appels, au plus n retraits au total. O(1) amorti.
- Avec `array_shift`, le test de volume (200 000 événements dans la fenêtre) ferait des dizaines de milliards
  d'opérations. Avec un `in_array` ou un `count` filtré à chaque appel, pareil.
- Le nouvel événement est ajouté **avant** de comparer au seuil : il compte dans la fenêtre.
