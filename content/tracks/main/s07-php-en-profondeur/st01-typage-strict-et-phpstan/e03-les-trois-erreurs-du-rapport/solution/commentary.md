Chaque erreur de PHPStan correspond à une entrée réelle qui casse :

1. **Ligne 9** : un véhicule sans conducteur. `?->` donne `null` au lieu de planter, et `??` fournit le texte.
2. **Ligne 16** : un véhicule sans relevé. `end([])` renvoie `false`, que le type de retour `?int` refuse : une
   `TypeError` en pleine nuit. On traite le tableau vide d'abord ; `array_key_last` donne l'indice du dernier
   élément sans toucher au pointeur interne du tableau.
3. **Ligne 25** : une plaque absente. `array_search` renvoie `false`, et `$vehicles[false]` lit `$vehicles[0]` : le
   rapport affiche le premier véhicule de la flotte, **sans aucune erreur**. C'est le pire des trois : un résultat
   faux et silencieux. Une boucle qui renvoie `null` à la fin est plus simple et ne peut pas se tromper.

Le test « relevé à 0 km » vérifie qu'on n'a pas remplacé `false` par un test de vérité (`if (!$x)`) qui confondrait
`0` et l'absence de valeur.
