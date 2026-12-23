---
title: Les index B-tree
level: 3
kind: conceptual
minutes: 7
summary: Un index est une copie triée de quelques colonnes ; il sert aux recherches qui suivent son ordre de gauche à droite, et peut éviter un tri ou même la lecture de la table.
seeAlso: [sql.explain, sql.select-where]
---
## Une copie triée

Sans index, `WHERE plate = 'FG-482-KL'` lit toutes les lignes : un **parcours complet**, O(n). Un index B-tree
range les valeurs d'une ou plusieurs colonnes dans un arbre trié, très large et peu profond (trois ou quatre
niveaux pour des millions de lignes) : trouver une valeur coûte O(log n), puis on lit les entrées voisines.

Dans InnoDB (MySQL), la table elle-même est rangée selon la **clé primaire**. Un index secondaire contient les
colonnes indexées **plus la clé primaire**, qui sert à retrouver la ligne complète.

## L'index composite et la règle du préfixe

Un index sur `(vehicle_id, recorded_at)` est trié par véhicule, puis par date pour un même véhicule. Comme un
annuaire trié par nom puis prénom :

- `WHERE vehicle_id = 7` : utilise la 1re colonne ;
- `WHERE vehicle_id = 7 AND recorded_at >= '2027-01-01'` : utilise les deux ;
- `WHERE recorded_at >= '2027-01-01'` seul : inutilisable comme recherche (on ne trouve pas un prénom sans le nom).

L'index sert de gauche à droite, tant que les colonnes sont comparées par **égalité** ; la première colonne en
**plage** (`>`, `BETWEEN`, `LIKE 'abc%'`) est la dernière utilisée. D'où l'ordre habituel : égalités d'abord,
plage ensuite.

## Éviter le tri, éviter la table

- `ORDER BY` qui suit l'ordre de l'index (après les colonnes fixées par égalité) : les lignes sortent déjà
  triées, pas de tri supplémentaire.
- Un index **couvrant** contient toutes les colonnes dont la requête a besoin : MySQL n'ouvre pas la table.

## Ce qui empêche l'index

Une fonction sur la colonne (`WHERE YEAR(recorded_at) = 2027`), un calcul (`WHERE km * 2 > 100`), une
conversion implicite (comparer une colonne texte à un nombre), un `LIKE '%abc'` : l'arbre est trié sur la
valeur brute, pas sur son image. On réécrit : `recorded_at >= '2027-01-01' AND recorded_at < '2028-01-01'`.

## Le prix

Chaque index ralentit les écritures (il faut le tenir à jour) et occupe de la place. On indexe pour les requêtes
réelles, mesurées, pas « au cas où ».
