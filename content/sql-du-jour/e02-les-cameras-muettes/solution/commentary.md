**Le piège** : pour une caméra jamais vue, `last_seen_at < '…'` vaut `NULL`, pas vrai. `WHERE` ne garde que les
lignes où la condition est **vraie** : la caméra disparaît de la liste, alors que c'est la plus inquiétante.

**`IS NULL`** est le seul moyen de tester l'absence de valeur. `= NULL` vaut toujours `NULL`.

**Exactement 8 h** : `<` exclut une caméra vue pile à `08:00:00` ; elle a donné signe de vie à l'heure, elle
n'est pas muette.
