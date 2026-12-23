**`LEFT JOIN`** garde chaque garage, même sans intervention correspondante : ses colonnes de `repairs` valent alors
`NULL`.

**`COUNT(r.id)`, pas `COUNT(*)`** : `COUNT(*)` compte les lignes, et un garage sans intervention a quand même une ligne
(avec des `NULL`) : il compterait 1. `COUNT(r.id)` ignore les `NULL` et donne 0.

**`GROUP BY g.id, g.name`** : regrouper par l'identifiant évite de fusionner deux garages homonymes.
