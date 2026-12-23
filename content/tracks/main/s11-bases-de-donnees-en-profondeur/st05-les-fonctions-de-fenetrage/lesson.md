## Le pont avec la saison 2

À la saison 2, `GROUP BY` répondait à « combien par conducteur ? » en fusionnant les lignes de chaque groupe en
une seule. Une fonction de **fenêtrage** calcule aussi sur un groupe, mais **garde chaque ligne** et lui ajoute le
résultat. Disponible à partir de MySQL 8.

## La syntaxe

```sql
SELECT vehicle_id, read_on, km,
       km - LAG(km) OVER (PARTITION BY vehicle_id ORDER BY read_on) AS driven
FROM odometer_readings;
```

- `PARTITION BY vehicle_id` : chaque véhicule est une fenêtre à part.
- `ORDER BY read_on` : l'ordre dans la fenêtre, qui donne un sens à « précédent ».
- `LAG(km)` : la valeur de la ligne précédente dans la fenêtre ; `NULL` sur la première.

## Les fonctions utiles

| Fonction | Rôle |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3… sans ex æquo |
| `RANK()` | ex æquo au même rang, puis un saut (1, 1, 3) |
| `DENSE_RANK()` | ex æquo, sans saut (1, 1, 2) |
| `LAG(x)`, `LEAD(x)` | la ligne précédente, la suivante |
| `SUM(x)`, `AVG(x)`, `COUNT(x)` avec `OVER` | sur la fenêtre ; avec un `ORDER BY`, un cumul jusqu'à la ligne courante |

`SUM(x) OVER (PARTITION BY agency_id)` sans `ORDER BY` donne le total du groupe sur chaque ligne : pratique pour
une part en pourcentage.

Une fenêtre renvoie des valeurs ordinaires, qu'on combine avec les autres fonctions de MySQL. Pour les dates :
`DATEDIFF(fin, début)` compte les jours de `début` à `fin` (négatif si `fin` est plus tôt), et
`TIMESTAMPDIFF(HOUR, début, fin)` compte dans l'unité choisie.

## Le premier par groupe

Le WHERE est évalué **avant** les fenêtres. Pour garder le dernier plein de chaque véhicule :

```sql
WITH numbered AS (
  SELECT r.*, ROW_NUMBER() OVER (PARTITION BY vehicle_id ORDER BY filled_at DESC, id DESC) AS n
  FROM refuels r
)
SELECT … FROM numbered WHERE n = 1;
```

Le second critère du tri (`id DESC`) départage deux pleins à la même heure : sans lui, le résultat dépend du
hasard.

## Fenêtre et GROUP BY ensemble

Les fenêtres s'appliquent **après** le regroupement. On peut donc cumuler des totaux mensuels :
`SUM(SUM(cost)) OVER (PARTITION BY vehicle_id ORDER BY month)`. Le `SUM` intérieur fait le total du mois ; le
`SUM` extérieur fait le cumul des mois.
