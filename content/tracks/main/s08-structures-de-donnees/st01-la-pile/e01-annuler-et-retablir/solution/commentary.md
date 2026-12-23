- Annuler dépile la dernière action faite et l'empile sur la pile de rétablissement ; rétablir fait l'inverse.
- Une nouvelle action après une annulation crée une autre histoire : l'ancien futur n'a plus de sens, on vide la
  pile de rétablissement.
- Tout se passe au sommet : `$x[] = …` et `array_pop` sont en O(1). Réaffecter `[]` libère tout de suite les k
  actions de l'ancien futur, donc coûte O(k) dans cet appel ; mais chacune n'est libérée qu'une fois après avoir
  été empilée une fois : O(1) **amorti** par opération.
