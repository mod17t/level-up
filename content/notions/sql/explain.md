---
title: Lire un EXPLAIN
level: 3
kind: procedural
minutes: 6
summary: EXPLAIN montre le plan choisi par MySQL - l'ordre des tables, l'index utilisé, le nombre de lignes estimé, et les étapes coûteuses comme le tri externe ou la table temporaire.
seeAlso: [sql.index, sql.n-plus-un]
---
## La commande

```sql
EXPLAIN SELECT … ;            -- le plan estimé
EXPLAIN ANALYZE SELECT … ;    -- MySQL 8 : exécute et mesure chaque étape
```

Une ligne par table lue, dans l'ordre où MySQL les lit.

## Les colonnes qui comptent

| Colonne | Ce qu'elle dit |
|---|---|
| `type` | la façon de lire : `const`/`eq_ref` (une ligne), `ref` (égalité sur un index), `range` (plage), `index` (tout l'index), `ALL` (toute la table) |
| `possible_keys` / `key` | les index envisagés / celui choisi ; `key` vide : aucun |
| `rows` × `filtered` | l'estimation des lignes lues, et le pourcentage gardé après filtrage |
| `Extra` | `Using index` (couvrant), `Using where`, `Using filesort` (tri à part), `Using temporary` (table temporaire) |

## Les signaux d'alerte

- `type = ALL` sur une grosse table, surtout dans une jointure : un parcours complet par ligne de l'autre table.
- `key` vide alors qu'un index existe : avec `possible_keys` à `NULL`, la requête l'empêche (fonction ou calcul
  sur la colonne) ; avec `possible_keys` rempli, MySQL l'a écarté (conversion de type, parcours jugé moins cher).
- `Using filesort` et `Using temporary` sur beaucoup de lignes.
- `DEPENDENT SUBQUERY` : une sous-requête réexécutée pour chaque ligne.

On lit l'EXPLAIN, on forme une hypothèse, on change une chose (un index, une réécriture), et on relit.
