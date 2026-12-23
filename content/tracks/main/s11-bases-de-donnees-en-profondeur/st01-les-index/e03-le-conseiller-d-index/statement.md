## Ticket FLO-1012 · Le conseiller d'index

Avant chaque mise en production, l'équipe passe les requêtes lentes en revue. Écris un outil qui dit, pour un
index et une requête simplifiée, ce que MySQL peut tirer de l'index.

`IndexAdvisor::analyze(array $index, array $query): array`

- `$index` : la liste des colonnes de l'index, dans l'ordre, par exemple `['vehicle_id', 'recorded_at']`.
- `$query` : un tableau dont toutes les clés sont facultatives :
  - `equals` : les colonnes comparées par égalité (`=` ou `IN`) ;
  - `range` : la colonne comparée par une plage (`>`, `<`, `BETWEEN`…), ou `null` ;
  - `orderBy` : les colonnes du `ORDER BY`, dans l'ordre, toutes croissantes ;
  - `select` : les colonnes lues par le `SELECT` (`'*'` veut dire toutes).

Le résultat a trois clés :

- `prefix` (entier) : le nombre de colonnes de l'index qui servent à chercher.
- `sorted` (booléen) : vrai si les lignes sortent de l'index dans l'ordre du `ORDER BY` (toujours vrai sans
  `ORDER BY`).
- `covering` (booléen) : vrai si toutes les colonnes utilisées par la requête (conditions, tri et `SELECT`) se
  trouvent dans l'index. La table a une clé primaire `id`.

Une colonne dupliquée dans l'index lève une `InvalidArgumentException`.
