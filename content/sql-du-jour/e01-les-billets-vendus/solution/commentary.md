**`LEFT JOIN`** garde les spectacles sans billet : leurs colonnes `t.*` valent `NULL`.

**`COUNT(t.id)` et non `COUNT(*)`** : `COUNT(*)` compte les lignes, et un spectacle sans billet produit quand même
une ligne (remplie de `NULL`) : il afficherait 1. `COUNT(colonne)` ne compte que les valeurs non nulles.

**`s.starts_at` dans le `GROUP BY`** : MySQL 8 refuse de trier sur une colonne qui n'est ni regroupée ni agrégée
(`ONLY_FULL_GROUP_BY`). Regrouper par `s.id` suffirait en théorie, mais l'écrire évite toute surprise.
