- La concaténation de `$_GET['id']` est vulnérable, même pour un « nombre » : rien n'oblige l'utilisateur à envoyer
  un nombre.
- Avec `prepare` puis `execute`, la valeur voyage à part : `' OR 1=1 -- ` est cherché comme une immatriculation
  (qui n'existe pas).
- Un paramètre est toujours une **valeur**, jamais un nom de colonne, de table ou un mot-clé (`ASC`, `DESC`) : pour
  ceux-là, on choisit dans une liste fixe (`match ($sort) { 'plate' => 'plate', default => 'id' }`).
- Les jokers de `LIKE` (`%`, `_`) gardent leur sens dans la **valeur** : il faut les échapper soi-même si la saisie
  doit être cherchée telle quelle.
