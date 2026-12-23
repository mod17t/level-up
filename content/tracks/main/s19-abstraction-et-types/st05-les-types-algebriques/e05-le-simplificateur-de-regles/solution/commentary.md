- `simplifier` descend dans l'arbre, et trois petites méthodes (`non`, `et`, `ou`) construisent un nœud à partir de parties
  **déjà simplifiées**. Les sous-règles passent en arguments : chacune est calculée une fois, puis utilisée autant qu'on veut.
- Simplifier les parties d'abord change tout. Dans l'exemple de l'énoncé, la double négation n'existe pas dans la règle
  de départ : elle apparaît quand le `Et` a disparu.
- Avec une constante, on renvoie l'un des deux côtés sans rien construire. Si les deux côtés sont des constantes, les
  lignes du tableau sont d'accord entre elles : l'ordre où l'on examine gauche et droite ne change pas le résultat.
- `equals` des records compare toute la sous-règle. Avec `==`, deux conditions identiques écrites à deux endroits
  resteraient en double.
- Le `default` de `non` est voulu : « toute autre règle se nie telle quelle » restera juste si l'on ajoute un cas. Le
  `switch` principal, lui, n'en a pas : un nouveau nœud aurait des sous-règles à simplifier.
- « a ou non a » est toujours vraie, et la méthode ne le voit pas. Avec beaucoup de conditions
  indépendantes, reconnaître toutes les règles toujours vraies serait aussi difficile que SAT (saison 17) : on choisit plutôt
  une liste courte de réécritures sûres.
