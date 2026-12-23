- **Une colonne.** Le bit posé vaut 1 quand le total est impair : c'est ce que calcule `a ^ b ^ retenue`. La retenue vaut 1 quand le
  total est au moins 2 : `a` et `b` ensemble, ou bien un seul des deux avec la retenue. `(a && b) || (a && retenue) || (b && retenue)`
  est juste aussi, avec deux portes de plus.
- **La chaîne.** La case 0 est le poids faible, donc une boucle qui monte suit le sens de la retenue. En partant de la case 7, on
  poserait l'addition de gauche à droite et la retenue partirait du mauvais côté.
- **La soustraction** ne contient aucune nouvelle addition : on inverse b et on fait entrer une retenue de 1. Sur 8 bits,
  a + (255 − b) + 1 = (a − b) + 256, et 256 est justement le poids de la retenue finale. Elle vaut donc 1 quand a − b ≥ 0. Les
  processeurs font la même chose : un seul additionneur sert aux deux opérations.
- **estNul** réunit tous les bits par des OU, puis inverse. Une seule sortie, câblée une fois, évite au programme de comparer.
- **Le coût.** La retenue traverse les huit colonnes l'une après l'autre : la dernière colonne n'est juste qu'à la fin. C'est ce
  trajet, le plus long chemin de portes, qui fixe la vitesse maximale de l'horloge. Les vrais processeurs calculent les retenues
  par groupes pour le raccourcir.
