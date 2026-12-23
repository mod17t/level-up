**Dijkstra, plus un compteur** : avec des durées strictement positives, on sort les carrefours du tas par distance
croissante, et un carrefour sorti a sa distance définitive. Pour chaque carrefour, on tient aussi le nombre
d'itinéraires qui l'atteignent en cette distance. Une rue qui fait mieux **remplace** le compteur du voisin par celui
du carrefour courant ; une rue qui fait **aussi bien** l'**ajoute**.

**Pourquoi c'est juste** : quand un carrefour sort du tas, tous ceux qui le précèdent sur un plus court itinéraire
(plus proches, puisque les durées sont positives) sont déjà sortis et lui ont transmis leur compteur définitif.

**Les pièges** : un carrefour d'abord atteint par un détour doit voir son compteur **remplacé**, pas complété, quand
on trouve mieux ; les entrées périmées du tas peuvent être sautées sans rien changer au résultat ; deux rues parallèles de même durée font deux itinéraires ; le
nombre d'itinéraires explose (une grille en compte une quantité astronomique), d'où le modulo ; énumérer les
itinéraires ou faire un parcours en largeur sans tenir compte des durées ne marche pas.
