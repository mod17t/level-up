## Ticket VOL-1514 · Les piles de caisses

Le long du mur du centre de tri, les caisses sont empilées en colonnes de largeur 1, côte à côte. `hauteurs`
donne le nombre de caisses de chaque colonne, de gauche à droite. Dans `caisses.py`, écris :

- **`portee(hauteurs)`** : pour chaque colonne `i`, le nombre de colonnes consécutives qui se terminent en `i`
  (elle comprise) et dont aucune n'est plus haute que la colonne `i`. C'est ce que voit un capteur posé au
  sommet de la colonne `i` en regardant vers la gauche.
- **`plus_grand_rectangle(hauteurs)`** : l'aire du plus grand rectangle, aux côtés parallèles au sol, que l'on
  peut dessiner entièrement sur la face des caisses (une bâche à poser contre le mur). 0 s'il n'y a aucune
  colonne.

Exemple : pour `[2, 1, 5, 6, 2, 3]`, la portée vaut `[1, 1, 3, 4, 1, 2]` et le plus grand rectangle a une
aire de 10 (hauteur 5 sur les colonnes 2 et 3).

Les hauteurs sont des entiers positifs ou nuls ; il peut y avoir des centaines de milliers de colonnes. La liste reçue ne
doit pas être modifiée.
