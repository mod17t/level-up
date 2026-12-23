- La lecture d'une ligne est isolée dans `lire`, qui renvoie `null` pour « invalide » : un seul `catch`
  couvre les trois causes possibles, car `NumberFormatException` **hérite** d'`IllegalArgumentException`, que
  le record `Puce` lève aussi. La méthode est privée : ce `null` ne sort jamais de la classe.
- Une `HashMap` indexée par identifiant normalisé garde la **dernière** mesure de chaque puce : `put` remplace
  la précédente. Le record privé `Mesure` associe la puce et sa température, qui ne fait pas partie de `Puce`.
- Le seuil de 10 % se teste en entiers, `invalides * 10 > nonVides`, ce qui évite toute question d'arrondi.
  La vérification vient avant le classement : on ne calcule rien sur un journal qu'on va refuser.
- Toutes les catégories sont créées vides d'avance dans une `EnumMap` ; chaque liste est triée puis figée
  avec `List.copyOf`, et la map est enveloppée dans une vue non modifiable (une `EnumMap` garde l'ordre de
  l'enum, que `Map.copyOf` perdrait).
- Le podium est un stream court : trier les PREMIUM avec le comparateur à trois clés, garder les trois
  premiers. `reversed()` ne porte que sur la fréquence, car il vient avant les `thenComparing`.
- Le rendement porte sur les puces distinctes (`dernieres.size()`), pas sur les lignes : une puce re-testée ne
  compte qu'une fois.
- Tout est en O(n log n) au plus : un journal de plusieurs centaines de milliers de lignes se trie en une
  fraction de seconde.
