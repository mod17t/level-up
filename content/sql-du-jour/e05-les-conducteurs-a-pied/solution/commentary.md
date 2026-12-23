**Le piège de `NOT IN`** : dès que la sous-requête contient un `NULL`, `id NOT IN (3, 5, NULL)` vaut `NULL` pour
tout `id` qui n'est ni 3 ni 5 (« différent d'une valeur inconnue » est inconnu). La requête ne renvoie alors
**rien**, sans erreur. Le jeu de départ n'a pas de `NULL` : la requête de départ y semble juste.

**L'anti-jointure** : `LEFT JOIN … WHERE v.id IS NULL` garde les conducteurs pour lesquels aucun véhicule n'a
été trouvé. On teste une colonne qui ne peut pas être nulle dans une vraie ligne (`v.id`, la clé primaire).

**Autres écritures justes** : `NOT EXISTS (SELECT 1 FROM vehicles v WHERE v.driver_id = d.id)`, ou
`NOT IN (SELECT driver_id FROM vehicles WHERE driver_id IS NOT NULL)`.
