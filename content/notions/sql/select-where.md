---
title: Choisir des colonnes et filtrer (SELECT, WHERE)
level: 1
kind: procedural
minutes: 4
summary: SELECT choisit les colonnes, WHERE garde les lignes qui vérifient une condition.
seeAlso: [sql.order-by-limit, sql.null]
---
## Un exemple

```sql
SELECT plate, model, mileage
FROM vehicles
WHERE status = 'active'
  AND mileage >= 30000;
```

- `SELECT` liste les colonnes du résultat, **dans cet ordre**. Évite `SELECT *` dans le code : une colonne ajoutée
  plus tard changerait ton résultat.
- `FROM` dit dans quelle table on lit.
- `WHERE` garde les lignes pour lesquelles la condition est **vraie**.

## Les conditions utiles

```sql
mileage BETWEEN 10000 AND 20000      -- bornes incluses
status IN ('active', 'maintenance')  -- une valeur parmi une liste
plate LIKE 'AB-%'                    -- % : n'importe quelle suite de caractères
NOT (status = 'sold')                -- négation
```

`AND` est prioritaire sur `OR` : `a OR b AND c` se lit `a OR (b AND c)`. Mets des parenthèses dès qu'il y a les
deux.

## Les dates

En MySQL, une date s'écrit comme une chaîne au format ISO : `'2027-01-01'`. Pour « avant le 1er janvier 2027 » :
`next_service_at < '2027-01-01'`. Avec une colonne `DATETIME`, `<= '2026-12-31'` oublierait la journée du 31 après
minuit : préfère une borne stricte sur le jour suivant.

## À retenir

- Une colonne par besoin, dans l'ordre demandé.
- Les bornes de `BETWEEN` sont incluses ; « au moins 30 000 » s'écrit `>= 30000`.
- Une condition sur une valeur absente (`NULL`) ne s'écrit pas avec `=` : voir la fiche sur `NULL`.
