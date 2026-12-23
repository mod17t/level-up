- `bonnes / total * 100` divise deux `int` : `3 / 4` vaut `0`, puis `0 * 100` vaut `0`, converti en `0.0`
  au retour. `1000.0 * bonnes / total` passe en `double` dès la première opération, puis `Math.round(…) / 10.0`
  ne garde qu'un chiffre après la virgule.
- `plaquettes * pucesParPlaquette` multiplie deux `int` : le résultat déborde **avant** d'être converti en
  `long` pour le retour. `(long) plaquettes * …` convertit le premier opérande, et la multiplication se fait
  en `long`. `(long) (plaquettes * pucesParPlaquette)` serait encore faux : la conversion viendrait après le
  débordement.
- Les deux vérifications viennent avant tout calcul, dans l'ordre demandé : un appel invalide ne produit
  jamais de pourcentage.
- `verdict` teste le seuil le plus haut d'abord, ce qui évite de répéter la borne supérieure dans chaque
  condition.
