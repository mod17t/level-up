**Le piège du `WHERE` après un `LEFT JOIN`** : pour un conducteur sans amende, `f.issued_on` vaut `NULL`, la condition
`YEAR(f.issued_on) = 2026` est inconnue, et `WHERE` supprime la ligne. La jointure externe redevient interne.

**La condition dans `ON`** : elle restreint les amendes **qu'on rattache**, sans supprimer de conducteur. Ceux qui n'ont
que des amendes anciennes gardent leur ligne, avec 0.

**Les bornes de dates** (`>= '2026-01-01' AND < '2027-01-01'`) fonctionnent aussi avec un index sur `issued_on`, ce
que `YEAR(...)` empêche.
