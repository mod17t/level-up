**`AVG` ignore les `NULL`** : la moyenne de 8, 6 et `NULL` vaut 7 (deux notes), pas 4,7 (trois inspections). C'est
souvent ce qu'on veut, mais pas ici.

**`COALESCE(score, 0)`** remplace chaque `NULL` par 0 **avant** la moyenne : l'inspection manquée compte. Écrire
`SUM(score) / COUNT(*)` donne le même résultat (`COUNT(*)` compte toutes les lignes), sauf pour un véhicule jamais
noté : `SUM` vaut alors `NULL`, et la moyenne aussi, au lieu de 0. Il faudrait `COALESCE(SUM(score), 0) / COUNT(*)`.
