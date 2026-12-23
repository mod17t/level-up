**La requête préparée** sépare le code SQL (`prepare`) de la donnée (`execute`) : la saisie ne peut plus fermer
une chaîne ni ajouter de condition. L'apostrophe de `O'B` est cherchée comme un caractère normal.

**Les jokers** : une requête préparée protège la **structure** de la requête, pas le **sens** de la valeur. Dans un
`LIKE`, `%` et `_` restent des jokers. On les échappe donc dans la valeur, avec un caractère choisi (`!`), déclaré
par `ESCAPE '!'`, et on échappe d'abord ce caractère lui-même. Le `%` final, ajouté par le code, garde son sens de
joker : c'est lui qui fait « commence par ».

**La saisie vide** est refusée avant la requête : `'' . '%'` correspondrait à tout le parc.
