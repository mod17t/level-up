- La fabrique `() -> new EnumMap<>(Categorie.class)` est un `Supplier` : `groupingBy` l'appelle pour créer
  la map. Sans elle, on obtient une `HashMap`, dont l'ordre n'est pas garanti.
- `groupingBy` ne connaît que les éléments qu'il voit passer : une catégorie absente du résultat filtré
  n'a pas de clé. Si toutes les catégories doivent apparaître, il faut les ajouter à part.
- `averagingInt` cumule somme et nombre pour chaque groupe, puis divise en `double` : les deux maps de la
  boucle et la conversion `(double)` disparaissent.
- Un stream est un parcours, pas une collection : une fois consommé, un second `collect` lève
  `IllegalStateException`.
