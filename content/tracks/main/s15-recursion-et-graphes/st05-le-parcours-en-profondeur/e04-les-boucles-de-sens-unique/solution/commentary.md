- Le réseau est d'abord complété : un carrefour qui n'est qu'une destination devient un sommet sans rue
  sortante (`rues.get(sommet, ())`).
- La pile contient des paires `(carrefour, itérateur sur ses voisins)` : à tout instant, ses carrefours forment
  le chemin en cours, exactement les sommets « en cours ».
- Un voisin « en cours » est donc sur la pile : la boucle est la fin du chemin à partir de lui, plus lui-même.
- Un voisin « terminé » est ignoré : tout ce qui part de lui a déjà été exploré, sans boucle.
- La boucle extérieure relance un parcours depuis chaque carrefour pas encore vu : une boucle peut se trouver
  dans une partie du réseau inaccessible depuis le premier carrefour.
- Les pièges sont la différence de deux ensembles : ce qu'on atteint depuis le dépôt, moins ce qui atteint le
  dépôt. Ce second ensemble est ce qu'on atteint depuis le dépôt dans le réseau **inversé**.
