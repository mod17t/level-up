## Ticket VOL-1543 · Les zones de stockage

Le centre de tri a posé ses bornes de recharge sur une grille : chaque borne est un couple `(x, y)`
d'entiers, et un câble entre deux bornes suit les allées, donc mesure `|x1 - x2| + |y1 - y2|`. Dans
`stockage.py`, `UnionFind` et `liaisons(bornes)` (toutes les paires, triées par longueur) sont écrits.
Complète :

- **`cablage(bornes)`** : la longueur totale minimale de câble pour que toutes les bornes soient reliées
  (directement ou par d'autres bornes). 0 pour zéro ou une borne.
- **`regrouper(bornes, k)`** : partager les bornes en exactement `k` zones non vides de façon à rendre
  **l'écart** le plus grand possible, l'écart étant la plus petite distance entre deux bornes de zones
  différentes. Renvoie `(ecart, zones)` : chaque zone est la liste triée des indices de ses bornes, et les
  zones sont triées par leur premier indice. S'il y a plusieurs partages optimaux, n'importe lequel convient.
  `ValueError` si `k < 2` ou si `k` dépasse le nombre de bornes.

Jusqu'à 200 bornes. Les listes reçues ne doivent pas être modifiées.
