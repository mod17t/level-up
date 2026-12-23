**`HAVING`, pas `WHERE`** : `WHERE` filtre les lignes **avant** le regroupement, quand le nombre de véhicules par
modèle n'existe pas encore. `HAVING` filtre les groupes **après** : c'est là qu'on peut tester `COUNT(*)`.

**« Au moins 3 »** : `>= 3`. Le jeu caché contient un modèle à exactement 3 véhicules.
