- `$copy` est une copie (faite au moment de l'écriture) : 3 et 4.
- `$same` désigne **le même objet** que `$truck` : 200.
- `clone` crée un autre objet : `$truck` reste à 200.
- La fonction écrit dans **sa** copie du tableau : 3 dedans, toujours 2 dehors.
- Après la première boucle, `$plate` est une référence vers `$fleet[2]`. La seconde boucle affecte chaque élément à
  `$plate`, donc à `$fleet[2]` : `'ab'`, puis `'cd'`, puis `$fleet[2]` lui-même, qui vaut alors `'cd'`. Le dernier
  véhicule a disparu sans aucune erreur. `unset($plate)` après la première boucle l'évite.
