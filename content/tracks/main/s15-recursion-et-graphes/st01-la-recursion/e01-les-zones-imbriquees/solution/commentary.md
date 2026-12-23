- Le cas de base n'a pas toujours besoin d'un `if` : une boucle sur une liste vide en tient lieu.
- Descendre avec un paramètre (`niveau`), remonter avec un `return` : c'est le schéma de presque toutes les
  récursions sur des arbres.
- `None` est une réponse comme une autre pour « pas dans ce sous-arbre » ; le tester explicitement évite de
  confondre avec une liste vide ou un 0.
- La profondeur de la pile d'appels suit la profondeur de l'arborescence, pas son nombre de zones.
