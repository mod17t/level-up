- La pile contient des paires **symbole, position** : le symbole pour vérifier la correspondance, la position pour
  signaler l'erreur au bon endroit.
- Un fermant dépile le sommet. Pile vide (`array_pop` renvoie `null`) ou mauvais type : erreur sur ce fermant.
- À la fin, s'il reste des ouvrants, le plus ancien est **au fond** de la pile, `$open[0]`.
- Les apostrophes font basculer un **état** : entre deux apostrophes, on ne regarde plus que l'apostrophe fermante.
  Si on finit dans cet état, c'est l'apostrophe ouvrante qui est en faute, sauf si un symbole resté ouvert la
  précède, puisqu'il est forcément plus à gauche.
- Un seul passage, O(1) par caractère : O(n) au total. Le test de volume vérifie qu'aucune opération cachée
  (`array_shift`, recherche dans la pile) n'a glissé dans la boucle.
