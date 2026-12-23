Trois temps :

1. **Initialiser** une ligne par équipe inscrite, indexée par son nom : les équipes sans match existent dès le
   départ, avec des zéros.
2. **Enregistrer** chaque match deux fois, une fois du point de vue de chaque équipe : la différence de buts de
   l'une est l'opposée de celle de l'autre. Le passage par référence (`array &$row`) modifie la ligne en place.
3. **Trier** avec les trois critères enchaînés par `?:`, après `array_values` pour obtenir une liste.

Les pièges que les tests cachés vérifient : l'équipe qui n'a pas joué, le départage complet, le tournoi vide, et
le résultat qui doit être une liste (`usort` renumérote les clés, mais seulement si on l'appelle sur le tableau
qu'on renvoie).
