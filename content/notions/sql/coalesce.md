---
title: Remplacer NULL par une valeur (COALESCE)
level: 1
kind: procedural
minutes: 2
summary: COALESCE renvoie le premier de ses arguments qui n'est pas NULL.
seeAlso: [sql.group-by]
---
## L'idée

```sql
COALESCE(a, b, c)   -- a si a n'est pas NULL, sinon b, sinon c
```

L'usage le plus courant : donner une valeur par défaut à un agrégat vide.

```sql
SELECT d.last_name, COALESCE(SUM(f.amount), 0) AS total
FROM drivers d
LEFT JOIN fines f ON f.driver_id = d.id
GROUP BY d.id, d.last_name;
```

Sans `COALESCE`, un conducteur sans amende aurait `total = NULL`.

## Attention au type

`COALESCE(SUM(amount), 0)` sur une colonne `DECIMAL(8,2)` renvoie `0.00` dans MySQL : le résultat prend le type
le plus large de ses arguments. Le `NULL` n'est **pas** égal à `0` : `NULL = 0` vaut `NULL`, ni vrai ni faux.

## À retenir

- Premier argument non `NULL`.
- Le partenaire naturel de `LEFT JOIN` + agrégat.
