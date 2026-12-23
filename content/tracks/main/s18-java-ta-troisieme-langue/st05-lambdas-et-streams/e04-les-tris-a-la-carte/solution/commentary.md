- Une `Map` associe chaque nom à son comparateur : ajouter une clé de tri, c'est ajouter une ligne, sans
  toucher à la logique.
- `reversed()` est appliqué au comparateur d'**une** clé, avant de l'enchaîner : appliqué à la chaîne
  entière, il inverserait aussi les clés précédentes.
- `thenComparing` enchaîne les clés dans l'ordre de la description : la deuxième ne sert qu'à départager les
  égalités de la première.
- Toutes les clés sont analysées dans `comparateur`, avant le moindre tri : une faute de frappe dans la
  description est signalée tout de suite, même si la liste à trier est vide ou n'a qu'un élément (auquel cas
  le comparateur ne serait jamais appelé).
- `switch` avec flèches renvoie une valeur, et son `default` lève l'exception du sens inconnu.
- `trier` copie la liste avant de la trier : celle de l'appelant reste intacte, même si elle est non
  modifiable.
