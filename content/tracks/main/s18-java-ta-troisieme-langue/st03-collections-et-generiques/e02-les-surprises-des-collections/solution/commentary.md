- `frequences.remove(1)` reçoit un `int` : c'est la version « par indice » qui est choisie, elle retire
  l'élément d'indice 1, qui vaut `1`. `remove(Integer.valueOf(2))` reçoit un objet : elle retire la valeur `2`.
  Il reste `[3000, 2600]`. Avec `remove(2)`, on aurait retiré `2600`.
- `merge` compte les lots ; le `TreeMap` affiche les clés triées. `getOrDefault("L9", 0)` renvoie `0` sans
  ajouter la clé.
- `List.of` est non modifiable : `add` lève `UnsupportedOperationException`, et la liste a toujours 2
  éléments.
- Les chaînes se comparent caractère par caractère, selon leur code : `W10` vient avant `W2` (car `1` < `2`),
  et toutes les majuscules avant les minuscules. Pour un tri « naturel » des numéros, il faut un
  `Comparator` qui compare les nombres.
