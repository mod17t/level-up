- **Une boucle, une opération simple par tour** : O(n).
- **`in_array` dans une boucle** : `in_array` parcourt `$unique` à chaque tour. Deux boucles imbriquées, dont une
  invisible : O(n²).
- **Un tableau associatif** : écrire `$seen[$id]` coûte O(1) (hachage), une fois par élément : O(n). Même
  résultat que l'extrait précédent, pour un coût sans commune mesure.
- **×10 sur n, ×100 sur le temps** : c'est la signature d'un O(n²). Sur 1 million d'événements, ce serait
  presque trois heures.
