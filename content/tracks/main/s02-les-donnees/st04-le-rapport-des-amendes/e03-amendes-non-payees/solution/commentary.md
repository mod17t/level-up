**Le piège** : le `WHERE` s'applique *après* la jointure. Un conducteur dont toutes les amendes sont payées n'a que
des lignes où `paid_at` est rempli : un filtre `f.paid_at IS NULL` dans le `WHERE` les élimine toutes, et le
conducteur disparaît. Placé dans le `ON`, le filtre choisit **quelles amendes joindre** sans jamais retirer de
conducteur.

**`COUNT(f.id)` et non `COUNT(*)`** : pour un conducteur sans amende jointe, la ligne existe quand même (avec des
`NULL` à droite). `COUNT(*)` compterait 1, `COUNT(f.id)` compte 0.

**`COALESCE(SUM(...), 0)`** : la somme d'aucune valeur vaut `NULL`, pas `0`.

**Autre approche** : une sous-requête corrélée par conducteur. Plus lisible pour certains, mais une sous-requête par
ligne. Sur MySQL 5.7, mesure avec `EXPLAIN` avant de choisir. L'index utile est `fines(driver_id, paid_at)`.
