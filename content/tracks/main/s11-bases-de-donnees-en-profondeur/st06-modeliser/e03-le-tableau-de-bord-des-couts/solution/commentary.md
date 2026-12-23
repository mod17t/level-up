- Deux CTE agrègent les pleins et les réparations de 2027 **séparément**, une ligne par véhicule : la jointure
  qui suit ne peut plus multiplier les lignes.
- Les `LEFT JOIN` gardent les véhicules sans dépense, et `COALESCE` transforme leurs `NULL` en zéro, avant
  l'addition (un `NULL` dans une addition donne `NULL`).
- Le filtre sur l'année est une plage sur la colonne nue : un index sur `filled_at` reste utilisable.
- Les véhicules sortis avant 2027 sont exclus dans la CTE `costs`, donc aussi du total de l'agence.
- `RANK` et `SUM … OVER` partitionnés par l'identifiant de l'agence ; `NULLIF` évite la division par zéro, et
  `COALESCE` affiche `0.0` à la place.
