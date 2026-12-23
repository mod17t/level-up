- `distance_bornee` commence par l'écart des longueurs : si la différence dépasse la limite, aucune table
  n'est remplie.
- Pendant le remplissage, si **toute** la ligne courante dépasse la limite, aucune case suivante ne peut
  redescendre : on renvoie `None` sans finir. Deux chaînes sans rien en commun s'arrêtent ainsi après
  quelques lignes.
- Le test final reste nécessaire : une ligne peut contenir une petite valeur ailleurs que dans la dernière
  colonne.
- `corrections` trie des triplets `(distance, rang, adresse)` : le rang dans le carnet départage les
  égalités, sans dépendre de l'ordre alphabétique.
