## Exemple commenté : le rapport de quarante secondes

La requête du rapport :

```sql
SELECT t.id, t.km,
       (SELECT SUM(f.liters) FROM fuel_logs f
        WHERE f.vehicle_id = t.vehicle_id AND DATE(f.filled_at) = DATE(t.started_at)) AS liters
FROM trips t
WHERE DATE(t.started_at) = '2027-03-14'
ORDER BY t.km DESC;
```

Son EXPLAIN :

```text
id select_type        table     type possible_keys    key  rows    Extra
1  PRIMARY            t         ALL  NULL             NULL 412000  Using where; Using filesort
2  DEPENDENT SUBQUERY f         ref  idx_vehicle_date idx_vehicle_date 300 Using where
```

La lecture, ligne par ligne :

1. `t` : `ALL` sur 412 000 lignes, alors qu'`idx_started_at` existe ; `possible_keys` vaut `NULL` : MySQL ne
   l'envisage même pas, parce que la fonction `DATE()` sur la colonne l'empêche. Réécriture : `t.started_at >= '2027-03-14' AND t.started_at < '2027-03-15'`.
2. `Using filesort` : le tri par `km` se fait à part. Sur les 900 trajets du jour, c'est acceptable ; sur
   412 000, non. Corriger le filtre suffit.
3. `DEPENDENT SUBQUERY` : la somme des pleins est recalculée pour **chaque** ligne de `t` lue. On la remplace
   par une jointure sur une table dérivée qui calcule les sommes du jour, une fois, groupées par véhicule.
   Avec un index `(vehicle_id, filled_at, liters)`, cette lecture affiche `Using index`.

Après correction : 900 lignes lues pour `t` (`range`), un seul calcul des sommes, et 40 ms au lieu de 40 s.
