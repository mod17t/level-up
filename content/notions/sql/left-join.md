---
title: La jointure externe (LEFT JOIN)
level: 1
kind: procedural
minutes: 4
summary: Garder toutes les lignes de la table de gauche, même celles qui n'ont aucune correspondance à droite.
seeAlso: [sql.coalesce, sql.group-by]
---
## L'idée

`INNER JOIN` ne garde que les couples qui se correspondent. `LEFT JOIN` garde **toutes** les lignes de la table
de gauche ; quand rien ne correspond à droite, les colonnes de droite valent `NULL`.

```sql
SELECT d.last_name, v.plate
FROM drivers d
LEFT JOIN vehicles v ON v.driver_id = d.id;
```

| last_name | plate |
|---|---|
| Moreau | AB-123-CD |
| Lefèvre | NULL |

Lefèvre n'a pas de véhicule : avec `INNER JOIN`, il aurait disparu du résultat.

## Le piège classique : la condition dans le WHERE

```sql
-- Faux : les conducteurs dont toutes les amendes sont payées disparaissent
SELECT d.last_name, f.amount
FROM drivers d
LEFT JOIN fines f ON f.driver_id = d.id
WHERE f.paid_at IS NULL;
```

Le `WHERE` s'applique **après** la jointure : il ne garde que les lignes où `f.paid_at` est `NULL`, ce qui
inclut les conducteurs sans amende (toute la partie droite est `NULL`)… mais exclut ceux dont **toutes** les
amendes sont payées. Une condition qui porte sur la table de droite va dans le `ON` :

```sql
LEFT JOIN fines f ON f.driver_id = d.id AND f.paid_at IS NULL
```

## À retenir

- `LEFT JOIN` : tout à gauche, `NULL` à droite quand rien ne correspond.
- Condition sur la table de droite : dans le `ON`, pas dans le `WHERE`.
- Compter les lignes de droite : `COUNT(f.id)`, pas `COUNT(*)` (qui compte aussi la ligne « vide »).
