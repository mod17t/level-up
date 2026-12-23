- `table_des_colis` remplit `meilleur[i][j]` (le plus de colis depuis `(i, j)`) de bas en haut et de droite à
  gauche : la droite, le bas et la diagonale sont déjà calculés. La bordure à `None` remplace le test « hors
  du plan ».
- `colis_max` et `trajet_le_plus_riche` partagent la table : une seule fonction la construit.
- La remontée part du départ : la voisine choisie doit valoir la valeur de la case moins son propre colis.
  Essayer `d`, `b`, `x` dans cet ordre applique la préférence, et une voisine qui convient existe toujours
  puisque la case n'est pas `None`.
- 40 000 cases et trois lectures chacune, sans aucune récursion : la pile ne limite plus la taille du plan.
