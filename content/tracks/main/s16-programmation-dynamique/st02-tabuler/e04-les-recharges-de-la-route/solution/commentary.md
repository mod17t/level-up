- Le départ devient une borne gratuite d'indice 0 : plus de cas particulier pour le premier tronçon.
- `meilleur[i]` est le couple `(coût, arrêts)` le plus petit pour arriver à la borne `i` et y recharger ; les
  tuples se comparent d'abord sur le coût, puis sur le nombre d'arrêts, exactement l'ordre demandé.
- La boucle intérieure remonte les bornes précédentes et s'arrête dès qu'elles sont hors de portée : chaque
  borne ne regarde que celles d'une fenêtre d'autonomie, pas toute la route.
- La fin choisit la meilleure borne à portée de la destination, puis `precedent` reconstruit le plan à
  l'envers.
