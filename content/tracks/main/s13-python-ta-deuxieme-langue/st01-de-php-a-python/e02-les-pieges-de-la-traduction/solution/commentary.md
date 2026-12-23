- `-7 // 2` vaut `-4` : la division entière arrondit vers moins l'infini, alors que `intdiv(-7, 2)` en PHP
  tronque vers zéro (`-3`).
- `"0"` est une chaîne non vide, donc vraie ; `[0]` est une liste non vide, donc vraie même si son élément est
  faux.
- `round(2.5)` vaut `2` (arrondi bancaire, au pair) ; `round(2.675, 2)` vaut `2.67` car `2.675` n'est pas
  représentable exactement en binaire : il vaut un peu moins. Pour de l'argent, on utilise des centimes
  entiers ou `decimal.Decimal`.
- `copie = charges` ne copie pas : les deux noms désignent la même liste, d'où `[82, 14, 50]` et `True`. Pour
  copier : `list(charges)` ou `charges.copy()`.
