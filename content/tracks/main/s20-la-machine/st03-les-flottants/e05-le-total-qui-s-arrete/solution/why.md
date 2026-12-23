Parce qu'elle coûte quatre additions au lieu d'une, et que chaque tour attend le résultat du précédent : le processeur ne
peut presque rien faire en parallèle. Pour la plupart des sommes, l'erreur d'une boucle ordinaire en `double` est déjà
bien plus petite que celle du capteur : un million de fois 0,1 donne 100 000,0000013. La compensation sert quand la somme
est très longue, quand les tailles sont très différentes, ou quand on n'a que des `float`, comme souvent sur une carte
graphique. Et elle ne répare pas des données déjà fausses : elle additionne bien ce qu'on lui donne.
