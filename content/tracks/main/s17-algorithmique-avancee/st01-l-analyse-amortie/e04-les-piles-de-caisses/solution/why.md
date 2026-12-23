Chaque tour de la boucle intérieure dépile un élément, et chaque élément n'est empilé qu'une fois. Sur
toute l'exécution, la boucle intérieure tourne donc au plus `n` fois, même si un seul tour de la boucle
extérieure peut dépiler beaucoup d'éléments d'un coup. Le total est O(n) : c'est l'argument d'agrégat de
l'analyse amortie. Les tests sur cent mille colonnes monotones le vérifient, là où une version O(n²)
ferait cinq milliards de comparaisons.
