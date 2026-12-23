---
title: Les fonctions de fenêtrage
level: 3
kind: procedural
minutes: 7
summary: Calculer sur un groupe de lignes sans les fusionner - rang, ligne précédente, cumul - avec OVER (PARTITION BY … ORDER BY …) ; MySQL 8 et plus.
seeAlso: [sql.group-by]
---
## La différence avec GROUP BY

`GROUP BY` réduit chaque groupe à une ligne. Une fonction de fenêtrage garde **toutes** les lignes et ajoute à
chacune un calcul fait sur sa « fenêtre » :

```sql
SELECT vehicle_id, recorded_at, odometer,
       odometer - LAG(odometer) OVER (PARTITION BY vehicle_id ORDER BY recorded_at) AS km_since_last
FROM readings;
```

`PARTITION BY` découpe en groupes (sans les fusionner), `ORDER BY` ordonne à l'intérieur de chaque groupe.

## Les fonctions

| Fonction | Rôle |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3… sans ex-æquo |
| `RANK()` / `DENSE_RANK()` | rang avec ex-æquo, avec ou sans trous (1, 1, 3 / 1, 1, 2) |
| `LAG(x)` / `LEAD(x)` | la valeur de la ligne précédente / suivante (NULL au bord) |
| `SUM(x) OVER (… ORDER BY …)` | cumul jusqu'à la ligne courante |
| `SUM(x) OVER (PARTITION BY …)` | total du groupe, sur chaque ligne |

## Le « premier par groupe »

Le dernier plein de chaque véhicule : numéroter dans chaque partition, puis garder le numéro 1, dans une CTE
(une fonction de fenêtrage ne peut pas apparaître dans le `WHERE`) :

```sql
WITH ranked AS (
  SELECT r.*, ROW_NUMBER() OVER (PARTITION BY vehicle_id ORDER BY filled_at DESC) AS n
  FROM refuels r
)
SELECT … FROM ranked WHERE n = 1;
```

Attention au cumul avec `ORDER BY` : par défaut, la fenêtre inclut les lignes **à égalité** avec la ligne
courante (`RANGE`). Pour un cumul ligne par ligne : `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.
