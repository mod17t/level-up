- `EnumMap` garantit l'ordre de l'enum ; on y met d'abord toutes les catégories à 0, puis `merge` compte.
  Sans cette initialisation, une catégorie absente du lot manquerait dans la map.
- `plusRapides` trie une **copie** : `puces.sort(…)` modifierait la liste de l'appelant, et lèverait
  `UnsupportedOperationException` sur un `List.of`.
- Dans le comparateur, `reversed()` vient **avant** `thenComparing` : il inverse seulement la fréquence. Placé à
  la fin, il inverserait aussi l'ordre des identifiants.
- `subList` renvoie une vue sur la copie ; `List.copyOf` en fait une liste indépendante et non modifiable.
  `Math.min(n, taille)` évite une `IndexOutOfBoundsException` quand le lot est plus petit que `n`.
- La consommation totale est un `long` : deux millions de puces à 1500 mW dépassent déjà la limite d'un `int`.
