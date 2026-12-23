- `somme_float` : l'accumulateur est un `float`, comme dans le code du banc. Avec des mesures de 0,1 volt, il s'arrête
  pour de bon à 2 097 152 : à cette taille, deux `float` voisins sont séparés de 0,25, et ajouter 0,1 retombe sur le même
  nombre.
- `erreur_du_total` : la référence est la même somme, en `double`. Un `double` a 29 bits de fraction de plus : son erreur
  est ici environ cinq cents millions de fois plus petite, donc négligeable. Sans `fabs`, l'erreur serait négative quand
  le total est trop petit.
- `somme_compensee` : `nouveau - total` dit ce qui a vraiment été ajouté, et ce calcul est exact dès que le total est le
  plus grand des deux. Le reste passe au tour suivant. En mathématiques, `manque` vaudrait toujours 0. gcc n'a pas le
  droit de faire cette simplification, sauf avec l'option `-ffast-math`, qui rend cette fonction inutile.
- `variance` : on retire la moyenne **avant** d'élever au carré. Les écarts sont petits, et leurs carrés aussi. La formule
  « moyenne des carrés moins carré de la moyenne », juste en mathématiques, soustrait deux nombres proches de 10¹⁸,
  séparés de leurs voisins de 128 : pour 1 000 000 004, …07, …13 et …16, elle donne **−128** au lieu de 22,5. Une variance
  négative n'existe pas.
- Cette version lit le tableau deux fois. Quand les mesures arrivent une par une, sans tableau, l'algorithme de **Welford**
  met à jour la moyenne et la somme des carrés d'écarts à chaque mesure, n étant leur nombre : `d = x - moyenne`,
  `moyenne += d / n`, `carres += d * (x - moyenne)`.
