## Ticket VOL-1313 · La ville sans fond

Le nouveau découpage de la ville est généré automatiquement : certaines arborescences ont des **milliers** de
niveaux (un îlot par immeuble, un point de dépôt par étage…), d'autres des milliers de sous-zones côte à côte.
Les fonctions récursives plantent. Écris dans `ville.py`, **sans récursion** :

- **`resume(zone)`** : un dict `{"zones": …, "colis": …, "poids": …, "profondeur": …}` (nombre de zones,
  nombre de colis, poids total, nombre de niveaux ; une zone seule a une profondeur de 1).
- **`zone_la_plus_profonde(zone)`** : le nom de la zone située au niveau le plus bas ; à égalité, la première
  rencontrée en lisant l'arborescence de haut en bas (une zone, puis ses sous-zones dans l'ordre).
- **`chemin_vers(zone, nom)`** : la liste des noms de la racine jusqu'à la zone `nom`, ou `None` ; si plusieurs
  zones portent ce nom, la première dans ce même ordre de lecture.

Une zone a la même forme qu'à l'exercice précédent : `{"nom": str, "colis": list[float], "sous_zones": list}`.
Les arborescences reçues ne doivent pas être modifiées.
