- `insert` suit le chemin d'une recherche et accroche le nœud à la première case vide : la règle gauche/droite reste
  vraie pour tous les nœuds au-dessus, et une recherche future suivra le même chemin.
- Les deux opérations coûtent O(hauteur). Avec des clés triées, chaque nouvelle clé part à droite au bout de la
  chaîne : la hauteur vaut n.
- La boucle remplace la récursion sans changer l'algorithme ; elle évite d'empiler un appel par niveau.
