## Ticket VOL-1554 · La tournée de nuit

Un robot part du dépôt (l'arrêt 0), passe exactement une fois par chacun des autres arrêts, et revient au
dépôt. `distances[a][b]` est la longueur du trajet de `a` vers `b` ; à cause des sens uniques, elle peut
différer de `distances[b][a]`. Dans `tournee.py`, écris :

- **`plus_courte_tournee(distances)`** : `(longueur, ordre)`, où `ordre` est la liste des arrêts dans l'ordre
  de passage, commençant par 0 (sans répéter le retour au dépôt), et `longueur` la longueur totale, retour au
  dépôt compris, la plus petite possible. S'il y a plusieurs tournées optimales, n'importe laquelle convient.
  Pour un seul arrêt, `(0, [0])`. `ValueError` s'il n'y a aucun arrêt.

Le code actuel essaie tous les ordres possibles et ne finit plus dès dix arrêts. Les distances sont des
entiers positifs ou nuls ; il y a au plus onze arrêts, et la matrice reçue ne doit pas être modifiée.
