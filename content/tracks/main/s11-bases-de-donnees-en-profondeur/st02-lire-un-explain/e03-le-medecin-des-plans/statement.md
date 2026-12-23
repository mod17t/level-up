## Ticket FLO-1022 · Le médecin des plans

La revue hebdomadaire passe des dizaines d'EXPLAIN. Écris un outil qui signale automatiquement les problèmes.

`ExplainDoctor::diagnose(array $rows): array` reçoit les lignes d'un EXPLAIN telles que PDO les renvoie : des
tableaux avec les clés `id`, `select_type`, `table`, `type`, `possible_keys`, `key`, `rows` et `Extra`. Les
valeurs peuvent être `null`, et `rows` peut arriver sous forme de chaîne.

Pour chaque ligne, dans l'ordre, et pour chaque règle dans cet ordre, ajoute au résultat :

1. `parcours-complet:<table>` si `type` vaut `ALL` et que `rows` vaut au moins 1 000 ;
2. `index-non-utilise:<table>` si `possible_keys` n'est pas vide et que `key` est vide ;
3. `sous-requete-dependante:<table>` si `select_type` vaut `DEPENDENT SUBQUERY` ;
4. `tri-externe:<table>` si `Extra` contient la remarque `Using filesort` ;
5. `table-temporaire:<table>` si `Extra` contient la remarque `Using temporary`.

« Vide » veut dire `null` ou chaîne vide. Les remarques d'`Extra` sont séparées par des points-virgules, avec
des espaces éventuels. Un plan sans problème donne une liste vide.
