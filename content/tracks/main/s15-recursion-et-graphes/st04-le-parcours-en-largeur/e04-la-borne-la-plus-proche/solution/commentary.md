- Un seul parcours, `_parcours`, sert aux trois fonctions : il accepte **plusieurs départs**. Avec toutes les
  bornes, il donne la distance à la plus proche ; avec une seule case, la distance d'un trajet.
- `_voisins` concentre les règles de déplacement (dans le plan, pas d'obstacle) : une seule fonction à
  vérifier.
- `dist.get(case)` renvoie `None` pour une case jamais atteinte : les obstacles et les poches sans borne sont
  traités sans code particulier.
- `longueur_du_trajet` vérifie d'abord que les deux cases sont libres et dans le plan : un départ sur un
  obstacle ne doit pas entrer dans la file.
- La case la plus isolée se lit dans le tableau des distances, en le parcourant dans l'ordre de lecture avec
  une comparaison stricte.
- Un parcours par case libre coûterait O(n²) parcours de O(n) cases sur un plan de n cases : 500 millions
  d'opérations pour 150 × 150. Le parcours à départs multiples fait le tout en un passage.
