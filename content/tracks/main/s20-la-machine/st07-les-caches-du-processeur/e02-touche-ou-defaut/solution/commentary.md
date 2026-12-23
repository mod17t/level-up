1. 300 / 32 = 9, reste 12 : bloc 9, décalage 12. Puis 9 = 8 × 1 + 1 : étiquette 1, ensemble 1. Prendre 9 pour étiquette marcherait aussi
   dans un vrai cache, mais garderait trois bits inutiles : l'ensemble les donne déjà.
2. Les blocs sont 0, 1, 8, 0, 1. Le bloc 8 vise l'ensemble 0 (8 % 8 = 0) et chasse le bloc 0, donc l'adresse 8 est un défaut. Le
   bloc 1 est seul dans l'ensemble 1 : l'adresse 44 est la seule touche.
3. Avec 4 ensembles, le bloc 8 vise toujours l'ensemble 0, mais il y a deux places. Les adresses 8 et 44 sont des touches.
4. 1 024 `int32_t` font 4 096 octets, soit 64 lignes de 16 cases. Avec un pas de 8, on lit deux cases par ligne : un défaut, une touche.
   Avec un pas de 16, une case par ligne : toujours 64 défauts, et plus aucune touche. Moitié moins d'additions, mais **autant de
   lignes** à charger.
5. `a` et `b` sont séparés de 256 octets, exactement la taille du cache. `a[i]` et `b[i]` visent donc toujours le même ensemble. `b[0]`
   chasse la ligne de `a[0]`, `a[1]` doit la recharger et chasse celle de `b`, et ainsi de suite. Chaque lecture est un défaut : 128.
6. Avec deux voies, les deux lignes tiennent côte à côte : 8 lignes par tableau, donc 16 défauts, tous obligatoires. Échanger l'ordre
   des deux lectures ou le sens du parcours ne sépare pas les deux lignes.
7. Le tableau occupe 16 384 lignes, le cache 512. À la fin du premier parcours, seules les 512 dernières lignes sont là, et le second
   parcours les chasse avant d'y arriver. Ces blocs ont déjà été lus, et un cache pleinement associatif n'a pas de conflit : c'est la
   capacité qui manque.
8. Après A, B, C, A, le plus ancien **dernier accès** est celui de B : A vient de resservir. D chasse donc B.
