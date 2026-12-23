- bloc = adresse / taille d'une ligne ; décalage = le reste ; ensemble = bloc % nombre d'ensembles ; étiquette = bloc / nombre
  d'ensembles.
- Le cache est vide au départ : l'étiquette d'une ligne non valide ne veut rien dire.
- Une fonction peut rendre une structure entière : `struct point p = {3, 4}; return p;`. On peut aussi remplir ses champs un par un.
- `c->lignes[e]` est une `struct ligne` ; `&c->lignes[e]` est son adresse, pour la modifier sur place.
