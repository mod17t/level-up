- À chaque tour, le nœud courant est retourné vers le précédent ; `$prev` est la tête de la partie déjà inversée :
  `a`, puis `ba`, puis `cba`.
- `$next` sauvegarde la suite avant qu'elle ne soit écrasée : sans lui, la boucle s'arrêterait après `a`.
- Après l'inversion, `a` est la queue : `show($a)` n'affiche plus que `a`. La liste complète part de `$prev`.
- `$same` et `$b` désignent le même nœud : le modifier change ce qu'affiche la liste.
