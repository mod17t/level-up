MySQL impose l'ordre `SELECT → FROM → JOIN … ON → WHERE → ORDER BY → LIMIT`, même si, à l'exécution, il lit
d'abord les tables (`FROM`, `JOIN`), filtre (`WHERE`), puis trie et limite.

**Les intrus** :
- `ORDER BY … LIMIT 10 WHERE …` : le `WHERE` après le `LIMIT` est une erreur de syntaxe.
- `v.driver_id = NULL` : la comparaison vaut toujours « inconnu », la requête ne renverrait rien (fiche `NULL`).
