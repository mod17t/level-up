**Compter avec un tableau associatif** : en PHP, un `array` est une table de hachage. `$counts[$id] ??= 0` puis
`++` coûte O(1) par événement, donc O(n) pour tout compter. Une recherche avec `in_array` ou `array_search` dans
une liste coûterait O(n) **à chaque événement**, soit O(n²) : c'est ce que le test de performance attrape.

**Trier les k caméras, pas les n événements** : le tri porte sur les identifiants distincts (k), en O(k log k).
`uksort` avec la comparaison `[$counts[$b], $a] <=> [$counts[$a], $b]` trie par nombre décroissant, puis par
identifiant croissant, en une seule passe.

**`array_slice(..., true)`** : le dernier argument conserve les clés. Sans lui, des identifiants numériques
seraient renumérotés.

**Complexité totale** : O(n + k log k). Pour aller plus loin quand k est énorme, un tas de taille `$limit`
(`SplMinHeap`) donne O(n + k log limit).
