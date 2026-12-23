- `driver_id = NULL` vaut `NULL` pour **toutes** les lignes, vides ou non : la requête ne renvoie jamais rien.
- On teste l'absence avec `IS NULL` (et la présence avec `IS NOT NULL`). `0` et `''` sont des valeurs, pas des
  absences.
- `COUNT(*)` compte les lignes, `COUNT(colonne)` les valeurs non nulles : c'est la base du `COUNT(f.id)` des
  jointures externes.
- La somme d'aucune ligne vaut `NULL` (d'où `COALESCE`). Et une comparaison avec une colonne vide écarte la ligne,
  même avec `<>`.
