- 450 et -270 donnent tous deux 90 dans le constructeur. Une seule écriture par valeur : comparer les champs suffit.
- Le constructeur ne « garde » rien, car il n'y a pas d'état avant lui : c'est la base. Les méthodes sont l'hérédité.
- Dans le premier cas de `demiTour`, `degres < 180` vient du `if`, mais `0 <= degres` vient de l'hypothèse. Dans le second,
  c'est `degres < 360`. Avec `degres` = 500, interdit par l'invariant, `demiTour` donnerait 320, mais avec 700 il donnerait
  520 : sans l'hypothèse, on ne peut rien conclure.
- Avec `%`, l'état serait faux dès la construction pour un angle négatif, avant même le premier appel : c'est la base qui
  tombe, et toute la preuve avec elle.
- Sans forme unique, `equals` doit appliquer la fonction d'abstraction : comparer `floorMod(degres, 360)` des deux côtés.
  Comparer les textes ne marche que si `toString` suit lui aussi la valeur, ce qui n'est pas le cas ici.
