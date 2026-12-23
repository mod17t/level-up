---
title: L'injection SQL et les requêtes préparées
level: 1
kind: conceptual
minutes: 5
summary: Une saisie collée dans une requête peut devenir du code SQL ; une requête préparée la garde à l'état de donnée.
seeAlso: [sql.select-where]
---
## Le problème

```php
$db->query("SELECT * FROM fines WHERE driver_id = " . $_GET['driver']);
```

Si `driver` vaut `12 OR 1=1`, la requête renvoie toutes les amendes de tous les conducteurs. Avec une apostrophe
et `-- `, on peut fermer une chaîne et neutraliser la fin de la requête. L'injection SQL figure depuis vingt ans
dans l'OWASP Top 10 : elle permet de lire, modifier ou supprimer des données.

## La protection : préparer, puis exécuter

```php
$stmt = $db->prepare('SELECT * FROM fines WHERE driver_id = :driver AND paid_at IS NULL');
$stmt->execute(['driver' => $_GET['driver']]);
$fines = $stmt->fetchAll(PDO::FETCH_ASSOC);
```

La requête et les valeurs voyagent **séparément** : la valeur ne peut plus changer la structure de la requête.

## Ce que les paramètres ne protègent pas

- Un nom de colonne, de table, ou un mot-clé (`ORDER BY`, `ASC`) ne peut pas être un paramètre : on le choisit
  dans une **liste blanche** fixe.
- Les jokers de `LIKE` (`%`, `_`) gardent leur sens dans la valeur : échappe-les si la saisie doit être cherchée
  telle quelle (`LIKE :p ESCAPE '!'`).

## À retenir

- Jamais de saisie concaténée dans du SQL, même un « nombre ».
- `prepare` + `execute` pour chaque valeur venue de l'extérieur.
- Liste blanche pour ce qui n'est pas une valeur.
