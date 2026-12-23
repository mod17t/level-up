- Ajouter à la fin garde l'arbre **complet**, ce qui garantit une hauteur en O(log n).
- La remontée rétablit la règle sur le seul chemin touché : du nouvel élément vers la racine. Pour 1 ajouté en
  case 6 : parent 2 (valeur 3), puis parent 0 (valeur 2), où il devient la racine.
- La règle ne dit rien entre frères : `[2, 5, 3, 9, 6, 4]` est un tas valide sans être trié.
- `soonest` lit la racine : O(1).
