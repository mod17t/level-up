- **Les sommes.** La version de départ descend chaque colonne : deux lectures de suite sont à `colonnes` cases l'une de l'autre, donc dans
  deux lignes de cache différentes, et la carte a plus de lignes que le cache. En échangeant les boucles, on lit la carte dans
  l'ordre où elle est rangée. Le total ne peut plus être une variable locale : les 64 sommes avancent ensemble, et leurs 4 lignes de cache
  restent chargées parce qu'elles resservent à chaque ligne de la carte. On obtient 260 défauts, le minimum.
- L'ordre des additions change, pas le résultat : on additionne des entiers, sans dépassement. Avec des `float`, chaque colonne est encore
  additionnée de haut en bas, dans le même ordre : le résultat serait identique lui aussi.
- **La mise à zéro** des totaux est devenue une étape à part, à cause des cases qui contiennent n'importe quoi au départ.
- **La transposition.** Un bloc de 16 × 16 touche 16 lignes de cache dans la source et 16 dans la destination : 32, exactement le cache.
  Chaque ligne est chargée, utilisée en entier, puis abandonnée pour toujours : 512 défauts, le minimum.
- **La taille du bloc** se calcule. Avec 8, chaque ligne n'est utilisée qu'à moitié avant d'être chassée dans la destination : 768
  défauts, juste au seuil. Avec 4 : 1 280. Avec 32, le bloc ne tient plus : 4 352, comme sans blocs.
- **Le plus petit** de `debut + BLOC` et de la dimension borne le dernier bloc. L'oublier écrit hors de la carte dès que 16 ne divise pas une
  dimension.
- Il existe une solution sans taille de bloc : couper la carte en deux dans sa plus grande dimension, et recommencer sur chaque moitié
  jusqu'à de très petits morceaux. À un moment, les morceaux tiennent dans le cache, **quelle que soit** sa taille. On parle d'algorithme
  indifférent au cache (*cache-oblivious*). Sur 64 × 64, en s'arrêtant à des
  morceaux de 4 × 4, il atteint lui aussi le minimum : 512 défauts.
