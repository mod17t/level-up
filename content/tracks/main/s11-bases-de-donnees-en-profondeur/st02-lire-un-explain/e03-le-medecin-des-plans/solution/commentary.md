- Une boucle sur les lignes, puis les cinq règles dans l'ordre : l'ordre du résultat suit celui du plan.
- `rows` est converti en entier : PDO renvoie souvent des chaînes.
- `Extra` est découpé sur `;` puis chaque morceau est nettoyé : on compare des remarques entières, sinon
  `Using index condition` serait confondu avec `Using index`.
- Une petite fonction dit ce qu'est « vide » une fois pour toutes, pour `possible_keys` comme pour `key`.
