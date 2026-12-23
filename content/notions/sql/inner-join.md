---
title: Joindre deux tables (INNER JOIN)
level: 1
kind: procedural
minutes: 4
summary: Associer chaque ligne d'une table aux lignes correspondantes d'une autre, grâce à une clé.
seeAlso: [sql.left-join, sql.select-where]
---
## Un exemple

```sql
SELECT v.plate, d.last_name
FROM vehicles v
INNER JOIN drivers d ON d.id = v.driver_id
WHERE v.status = 'active'
ORDER BY d.last_name, v.plate;
```

- `v` et `d` sont des **alias** : ils raccourcissent la requête et lèvent l'ambiguïté quand deux tables ont une
  colonne du même nom (`id`, `status`…).
- `ON` dit **comment** les lignes se correspondent : la clé étrangère `vehicles.driver_id` pointe vers `drivers.id`.

## Ce que fait INNER JOIN

Pour chaque véhicule, MySQL cherche les conducteurs dont l'`id` est égal à son `driver_id`. Le résultat contient un
couple par correspondance trouvée :

- un conducteur qui a deux véhicules apparaît **deux fois** ;
- un véhicule sans conducteur (`driver_id` à `NULL`) **disparaît** : `NULL = d.id` n'est jamais vrai.

Si ces lignes doivent rester, il faut une jointure externe (`LEFT JOIN`).

## L'ordre des clauses

`SELECT … FROM … JOIN … ON … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT …` : MySQL refuse un autre ordre.

## À retenir

- Toujours un `ON` explicite, sur la clé.
- Préfixe chaque colonne par son alias dès qu'il y a deux tables.
- `INNER JOIN` retire les lignes sans correspondance : c'est voulu, ou c'est un bug.
