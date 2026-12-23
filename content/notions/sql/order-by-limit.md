---
title: Trier et limiter (ORDER BY, LIMIT)
level: 1
kind: procedural
minutes: 3
summary: Sans ORDER BY, l'ordre des lignes n'est pas garanti ; LIMIT ne garde que les premières.
seeAlso: [sql.select-where, algo.sorting]
---
## L'ordre n'existe pas sans ORDER BY

Une table n'a pas d'ordre. MySQL renvoie souvent les lignes dans l'ordre d'insertion, mais **rien ne le garantit** :
un index, une mise à jour ou une nouvelle version suffisent à le changer. Si l'ordre compte, écris-le.

```sql
SELECT plate, mileage
FROM vehicles
ORDER BY mileage DESC, plate;
```

`DESC` : décroissant. Le second critère (`plate`) **départage** les égalités : sans lui, deux véhicules au même
kilométrage peuvent sortir dans n'importe quel ordre, et ton résultat change d'une exécution à l'autre.

## LIMIT

```sql
ORDER BY next_service_at, plate
LIMIT 5;
```

`LIMIT` garde les 5 premières lignes **après** le tri. Sans tri complet (critère de départage compris), « les 5
premières » n'a pas de sens précis.

## À retenir

- Toujours un `ORDER BY` quand l'ordre fait partie de la demande.
- Toujours un critère de départage unique (souvent l'identifiant ou l'immatriculation).
- `LIMIT` s'applique en dernier.
