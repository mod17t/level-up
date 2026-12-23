- Arbre binaire de recherche (saison 8) : pour chaque nœud, les clés de gauche sont plus petites que la sienne,
  celles de droite plus grandes. Le parcours gauche, nœud, droite donne les clés triées.
- `a.compareTo(b)` est négatif si `a` vient avant `b`, nul s'ils sont égaux, positif sinon.
- Un arbre est vide, ou bien un nœud avec deux sous-arbres : la récursion suit cette forme.
- Copie du chemin : on recrée les nœuds visités, on partage les sous-arbres qu'on ne visite pas.
- Le plus petit élément d'un arbre se trouve en allant à gauche tant qu'on le peut.
