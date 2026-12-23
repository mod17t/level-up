`canTransitionTo` est la table du ticket, réécrite ligne par ligne : un `match ($this)` choisit la ligne, et chaque
branche liste les colonnes permises. `Retired => false` dit d'un coup qu'aucune sortie n'existe. Si un cas
s'ajoute, le `match` sans `default` refuse de l'ignorer.

`fromLegacy` **normalise** d'abord (`trim`, `strtoupper`), puis fait une correspondance explicite. `from` ne
convient pas : les anciens codes ne sont pas les valeurs de l'enum. Le `default => throw` (possible depuis PHP 8 :
`throw` est une expression) refuse toute donnée inattendue au lieu de la laisser passer.
