- « créé » s'affiche avant « début » : l'appel `compte()` n'exécute rien.
- `next(g)` exécute jusqu'au premier `yield` ; `list(g)` consomme le reste, jusqu'à « fin ».
- Le premier `sum` épuise l'expression génératrice ; le second additionne une séquence vide : 0. C'est le bogue
  du rapport : pour parcourir deux fois, on fait une liste.
- `groupby` ne regroupe que les éléments **consécutifs** : `R-1` apparaît deux fois dans le résultat.
- `islice` arrête la chaîne après trois carrés impairs ; la boucle infinie de `naturels` n'est jamais un
  problème.
