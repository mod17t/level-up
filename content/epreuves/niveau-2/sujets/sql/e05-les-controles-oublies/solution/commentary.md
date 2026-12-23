**`NULL` n'est ni avant ni après** : `NULL < '2024-12-01'` ne vaut ni vrai ni faux, mais inconnu, et `WHERE` ne garde
que le vrai. Les véhicules jamais contrôlés disparaissent sans erreur.

**`IS NULL`** est la seule façon de tester l'absence de valeur (`= NULL` est toujours inconnu). On l'ajoute avec
`OR`.
