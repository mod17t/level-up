**`COALESCE(a, b)`** renvoie la première valeur non nulle de la liste : le nom de scène s'il existe, sinon le nom
civil.

**Trier sur l'alias** : `ORDER BY display_name` trie sur le nom affiché, pas sur `stage_name`. Avec
`ORDER BY stage_name`, les artistes sans nom de scène (`NULL`) sortiraient tous en tête.
