## Exemple commenté : la fenêtre qui garde les lignes

Les relevés :

| vehicle_id | read_on | km |
|---|---|---|
| 4 | 2027-03-01 | 48 200 |
| 4 | 2027-03-08 | 48 650 |
| 4 | 2027-03-15 | 48 910 |
| 9 | 2027-03-01 | 12 040 |
| 9 | 2027-03-15 | 12 700 |

Avec un `GROUP BY`, on obtient une ligne par véhicule :

```sql
SELECT vehicle_id, MAX(km) - MIN(km) AS driven FROM odometer_readings GROUP BY vehicle_id;
-- 4 | 710
-- 9 | 660
```

Avec une fenêtre, chaque relevé reste, avec sa distance depuis le précédent du **même** véhicule :

```sql
SELECT vehicle_id, read_on, km,
       km - LAG(km) OVER (PARTITION BY vehicle_id ORDER BY read_on) AS driven
FROM odometer_readings
ORDER BY vehicle_id, read_on;
-- 4 | 2027-03-01 | 48200 | NULL
-- 4 | 2027-03-08 | 48650 | 450
-- 4 | 2027-03-15 | 48910 | 260
-- 9 | 2027-03-01 | 12040 | NULL
-- 9 | 2027-03-15 | 12700 | 660
```

`PARTITION BY` sépare les véhicules ; `ORDER BY read_on` définit « précédent ». Le `ORDER BY` final, lui, ne
fait que présenter le résultat.
