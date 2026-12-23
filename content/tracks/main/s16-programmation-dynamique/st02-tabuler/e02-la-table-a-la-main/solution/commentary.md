- Chaque case vaut son coût plus le minimum de la case du haut et de celle de gauche ; la première ligne et la
  première colonne n'ont qu'une voisine (l'autre vaut l'infini).
- La remontée depuis `(2, 2)` : 7 − 1 = 6, c'est la case du haut ; puis 6 − 1 = 5, encore le haut ; sur la
  première ligne, on ne peut plus que aller à gauche. Le chemin est construit à l'envers, puis retourné.
- La dernière boucle lit `ligne[j - 1]` déjà mise à jour : après deux passages, chaque case contient la somme
  cumulée de la précédente. C'est voulu ici, mais c'est aussi le piège d'une table à une ligne parcourue dans
  le mauvais sens.
