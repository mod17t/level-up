- `table_des_couts` remplit la table avec les coûts reçus : la première colonne cumule des suppressions, la
  première ligne des insertions, et chaque case prend le minimum des trois opérations (la diagonale ne coûte
  rien si les caractères sont égaux).
- `aligner` remonte depuis la dernière case : une voisine explique la case si sa valeur plus le coût de
  l'opération donne exactement celle de la case. Chaque pas ajoute une colonne (deux caractères, ou un
  caractère et un `-`), et les deux lignes sont retournées à la fin.
- La condition de boucle `i > 0 or j > 0` traite les bords : une fois une chaîne épuisée, il ne reste que des
  insertions ou des suppressions.
- `meilleure_adresse` ne remplace la meilleure que sur un coût strictement plus petit : à égalité, la première
  du carnet reste.
