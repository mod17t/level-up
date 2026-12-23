- L'invariant se vérifie en deux temps : **avant le premier tour** (rien n'est pris, il est vrai sans effort),
  puis **à chaque tour** (le plus petit restant est en tête de l'une des deux listes triées).
- La quantité qui diminue est le nombre d'éléments restants : un entier qui ne peut pas baisser indéfiniment.
- La sortie combine l'invariant (« ce qui est placé est trié et plus petit que le reste ») et la condition
  d'arrêt (« une liste est vide ») : la copie du reste termine la fusion.
- Le `<=` garde aussi la **stabilité** : à égalité, l'élément de `$a` passe d'abord.
