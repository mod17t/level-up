- `profondeur` : 1 pour la zone, plus la plus grande profondeur de ses sous-zones ; `default=0` traite le cas
  de base sans `if`.
- `chemin_vers` remonte `None` ou un chemin ; le premier sous-arbre qui trouve arrête la recherche, ce qui
  donne le premier homonyme dans l'ordre de lecture.
- `zones_vides` s'appuie sur une petite fonction récursive de plus (`nombre_de_colis`) : décomposer en
  fonctions simples rend chaque récursion évidente. Tester le poids (`poids_total == 0`) marcherait aussi ici,
  mais compter les colis dit exactement ce que demande le ticket.
- Le coût de `zones_vides` est quadratique dans le pire cas (chaque zone recompte son sous-arbre) ; pour une
  vingtaine de niveaux, la clarté l'emporte. L'exercice suivant montre comment tout calculer en un passage.
