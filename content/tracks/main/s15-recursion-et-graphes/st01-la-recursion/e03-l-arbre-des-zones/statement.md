## Ticket VOL-1312 · L'arbre des zones

Une zone est un dict `{"nom": str, "colis": list[float], "sous_zones": list[zone]}`. Dans `zones.py`,
`poids_total` est déjà écrite. Complète les trois autres fonctions, en récursif :

- **`profondeur(zone)`** : le nombre de niveaux de l'arborescence. Une zone sans sous-zone a une profondeur
  de 1.
- **`chemin_vers(zone, nom)`** : la liste des noms de la racine jusqu'à la zone nommée `nom` (les deux
  comprises), ou `None` si elle n'existe pas. Si plusieurs zones portent ce nom, la première rencontrée en
  lisant l'arborescence de haut en bas (une zone, puis ses sous-zones dans l'ordre).
- **`zones_vides(zone)`** : les noms des zones qui n'ont **aucun colis**, ni chez elles ni dans leurs
  sous-zones, dans le même ordre de lecture.

Les arborescences de Volta ont au plus une vingtaine de niveaux.
