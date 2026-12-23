## Ticket VOL-1333 · La borne la plus proche

Le plan d'une zone piétonne est une liste de chaînes de même longueur : `"."` case libre, `"#"` obstacle,
`"B"` borne de recharge (une case libre où se trouve une borne). Un robot se déplace d'une case à l'une de ses
quatre voisines (haut, bas, gauche, droite), sans traverser d'obstacle. Une case est un tuple
`(ligne, colonne)`. Écris dans `bornes.py` :

- **`distances_aux_bornes(plan)`** : une liste de listes de la taille du plan ; pour chaque case libre, le
  nombre d'étapes jusqu'à la borne la plus proche (0 sur une borne) ; `None` pour un obstacle ou une case
  qu'aucune borne ne peut atteindre.
- **`longueur_du_trajet(plan, depart, arrivee)`** : le nombre minimal d'étapes entre deux cases, ou `None`
  si c'est impossible (l'une des deux est un obstacle, ou aucun chemin ne les relie).
- **`case_la_plus_isolee(plan)`** : la case libre la plus éloignée de toute borne, parmi celles qu'une borne
  peut atteindre ; à égalité, la plus haute, puis la plus à gauche. `None` s'il n'y en a aucune.

Les plans de Volta vont jusqu'à 150 × 150 cases.
