---
title: Regrouper et agréger (GROUP BY)
level: 1
kind: procedural
minutes: 4
summary: Réduire plusieurs lignes à une seule par groupe, avec COUNT, SUM, AVG, MIN ou MAX.
seeAlso: [sql.left-join, sql.coalesce]
---
## L'idée

`GROUP BY` rassemble les lignes qui partagent la même valeur, puis une **fonction d'agrégat** résume chaque
groupe en une seule valeur.

```sql
SELECT v.brand, COUNT(*) AS vehicles, AVG(v.mileage) AS avg_mileage
FROM vehicles v
GROUP BY v.brand;
```

## Les règles

- Chaque colonne du `SELECT` est soit dans le `GROUP BY`, soit dans un agrégat. MySQL 5.7 l'impose par défaut
  (`ONLY_FULL_GROUP_BY`) ; sans ce mode, il renverrait une valeur prise au hasard dans le groupe.
- Pour filtrer **les groupes** (après agrégation), c'est `HAVING`, pas `WHERE` :

```sql
SELECT driver_id, COUNT(*) AS fines
FROM fines
GROUP BY driver_id
HAVING COUNT(*) >= 3;
```

## Ce que les agrégats font des NULL

`COUNT(colonne)`, `SUM`, `AVG`… **ignorent** les `NULL`. `COUNT(*)` compte les lignes, quelles qu'elles soient.
Un `SUM` sur un groupe qui ne contient que des `NULL` renvoie `NULL`, pas `0`.

## À retenir

- Une ligne par groupe ; tout le reste passe par un agrégat.
- `WHERE` filtre les lignes avant, `HAVING` filtre les groupes après.
- `SUM` de rien = `NULL`.
