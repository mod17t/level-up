**Comparer chaque relevé au précédent** : la boucle commence à 1, pour que `$i - 1` existe toujours. Dès qu'un relevé
est plus petit, on renvoie sa position : inutile de parcourir la suite.

**Strictement** : deux relevés égaux (véhicule resté au garage) ne sont pas une baisse.

**Les bornes** : une liste vide ou d'un seul relevé n'entre pas dans la boucle et renvoie `-1`.
