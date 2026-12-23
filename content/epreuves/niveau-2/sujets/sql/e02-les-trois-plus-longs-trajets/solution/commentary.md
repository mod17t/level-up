**`DESC`** : par défaut `ORDER BY` trie du plus petit au plus grand ; les plus longs d'abord demandent `km DESC`.

**Le départage** : sans seconde clé, deux trajets de même kilométrage sortent dans un ordre quelconque, et
`LIMIT 3` peut garder l'un ou l'autre. `ORDER BY km DESC, id` rend le résultat unique.
