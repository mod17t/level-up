---
title: La valeur absente (NULL)
level: 1
kind: conceptual
minutes: 4
summary: NULL veut dire « inconnu » ; toute comparaison avec NULL donne NULL, ni vrai ni faux.
seeAlso: [sql.select-where, sql.coalesce]
---
## Un problème d'abord

Cette requête cherche les véhicules sans conducteur attitré. Elle ne renvoie **aucune ligne**, même quand il y en a :

```sql
SELECT plate FROM vehicles WHERE driver_id = NULL;
```

## Pourquoi

`NULL` n'est pas une valeur : c'est l'**absence** de valeur, « inconnu ». Comparer quelque chose à l'inconnu donne
l'inconnu : `driver_id = NULL` vaut `NULL`, même quand `driver_id` est vide. Et `WHERE` ne garde que les lignes où
la condition est **vraie**.

```sql
WHERE driver_id IS NULL       -- les véhicules sans conducteur
WHERE driver_id IS NOT NULL   -- ceux qui en ont un
```

## Les conséquences moins visibles

- `fuel <> 'diesel'` **exclut** les lignes où `fuel` est `NULL` : elles ne sont ni égales ni différentes.
- `COUNT(*)` compte les lignes ; `COUNT(driver_id)` compte les valeurs **non nulles**.
- `x NOT IN (1, 2, NULL)` ne renvoie jamais rien : il faudrait être sûr que `x` diffère de l'inconnu.
- `SUM`, `AVG`, `MAX` ignorent les `NULL` ; la somme de rien vaut `NULL` (voir `COALESCE`).

## À retenir

Dès qu'une colonne peut être vide, demande-toi pour **chaque condition** ce que deviennent les lignes à `NULL`.
