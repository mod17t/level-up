- « Au moins un 7 » par complément : 10⁴ codes, dont 9⁴ sans aucun 7, d'où 3 439. `4 × 10³` compte plusieurs fois
  les codes qui ont plusieurs 7.
- 6 étoiles et 2 barres : C(8, 6) = C(8, 2) = 28. `3⁶` compterait des colis distincts.
- Le terme d'indice i compte les répartitions où **i quais choisis** sont forcés à dépasser, les autres étant
  libres (ils peuvent dépasser aussi). C'est pourquoi on alterne les signes : une répartition où exactement j
  quais dépassent est comptée `Σ (−1)ⁱ C(j, i) = 0` fois au total quand j ≥ 1.
- 367 robots pour 366 dates possibles : deux partagent une date. Rien ne garantit que chaque jour soit couvert.
- Après le pas i, `r` vaut `n (n − 1) … (n − i) / (i + 1)!`, c'est-à-dire C(n, i + 1) : un entier, donc la
  division `//` est exacte.
