- La grille n'est jamais convertie en graphe : les voisins se calculent au moment où on en a besoin.
- Le test des bornes est indispensable en Python : `plan[-1]` est la dernière ligne, sans erreur.
- `dist` joue deux rôles, les distances et l'ensemble des cases vues.
- Remplacer la file par une pile change l'ordre de visite : on trouve encore l'arrivée, mais plus la distance
  la plus courte.
