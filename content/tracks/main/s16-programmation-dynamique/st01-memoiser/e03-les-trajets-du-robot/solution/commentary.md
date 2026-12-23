- `trajets` : l'état est la position `(i, j)` ; le plan, fixe, reste hors des arguments. `@cache` sur la
  fonction intérieure suffit : au plus 121 états, trois additions chacun, au lieu de plus de huit millions
  d'appels.
- Le cache est créé à chaque appel de `trajets`, donc propre à un plan. Un `@cache` au niveau du module sur
  `depuis(i, j)` mélangerait les plans successifs.
- `colis_max` renvoie `None` pour « aucun trajet depuis ici ». On filtre les suites impossibles avant `max` ;
  s'il n'en reste aucune, la position est elle-même sans issue.
- La profondeur de récursion suit la longueur d'un trajet : une vingtaine de niveaux ici. Pour des quartiers
  de 300 × 300, il faudra remplir une table avec des boucles (étape suivante).
